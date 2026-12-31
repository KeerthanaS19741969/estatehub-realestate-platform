
import { Request, Response } from "express";
import bcrypt = require("bcryptjs");

import pool from "../config/database";
import { generateAccessToken } from "../utils/jwt";
import {
    generateRefreshToken,
    hashRefreshToken
} from "../utils/refreshToken";

const isProduction = process.env.NODE_ENV === "production";

const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000
};
// USER REGISTRATION
export const registerUser = async (req: Request, res: Response) => {

    try {
        // 1. Get details from frontend
        const { name, email, password } = req.body;

        // 2. Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                message: "Invalid input format"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        // 3. Check whether email already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        // 4. Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 5. Save user in PostgreSQL
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, role, created_at`,
            [name.trim(), normalizedEmail, hashedPassword]
        );

        const user = result.rows[0];

        // 6. Generate JWT token
        const token = generateAccessToken(user.id);
        // Generate refresh token
const refreshToken = generateRefreshToken();

// Hash refresh token before saving
const hashedToken = hashRefreshToken(refreshToken);

// Set refresh token expiry (7 days)
const expiresAt = new Date();
expiresAt.setDate(expiresAt.getDate() + 7);

// Save hashed refresh token in database
await pool.query(
    `INSERT INTO refresh_tokens
     (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [user.id, hashedToken, expiresAt]
);
        // 7. Send response
 // Set refresh token in HttpOnly cookie
res.cookie("refreshToken", refreshToken, refreshCookieOptions);

// Send access token in response
return res.status(201).json({
    message: "User registered successfully",
    user,
    accessToken: token
});

    } catch (error: unknown) {

        console.error("Registration error:", error);

        // Handle duplicate email database constraint
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// USER LOGIN
export const loginUser = async (req: Request, res: Response) => {

    try {
        // 1. Get email and password
        const { email, password } = req.body;

        // 2. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                message: "Invalid input format"
            });
        }

        // 3. Find user in database
        const result = await pool.query(
            "SELECT id, name, email, password_hash, role FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        // 4. Compare entered password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // 5. Generate JWT token
        const token = generateAccessToken(user.id);
        // 6. Generate refresh token
const refreshToken = generateRefreshToken();

// Hash refresh token
const hashedToken = hashRefreshToken(refreshToken);

// Set expiry to 7 days
const expiresAt = new Date();
expiresAt.setDate(expiresAt.getDate() + 7);

// Store refresh token hash in database
await pool.query(
    `INSERT INTO refresh_tokens
     (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [user.id, hashedToken, expiresAt]
);

        // 6. Send response
      // Set refresh token in HttpOnly cookie
res.cookie("refreshToken", refreshToken, refreshCookieOptions);

// Send access token in response
return res.status(200).json({
    message: "Login successful",
    user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    },
    accessToken: token
});

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
// REFRESH ACCESS TOKEN WITH TOKEN ROTATION
export const refreshAccessToken = async (
    req: Request,
    res: Response
) => {
    const client = await pool.connect();

    try {
   const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken || typeof refreshToken !== "string") {
            return res.status(400).json({
                message: "Refresh token is required"
            });
        }

        const hashedToken = hashRefreshToken(refreshToken);

        await client.query("BEGIN");

        // Find and lock the refresh token
        const result = await client.query(
            `SELECT id, user_id
             FROM refresh_tokens
             WHERE token_hash = $1
             AND expires_at > NOW()
             AND revoked_at IS NULL
             FOR UPDATE`,
            [hashedToken]
        );

        if (result.rows.length === 0) {
    await client.query("ROLLBACK");

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/api/auth"
    });

    return res.status(401).json({
        message: "Invalid or expired refresh token"
    });
}

        const oldToken = result.rows[0];

        // Revoke old refresh token
        await client.query(
            `UPDATE refresh_tokens
             SET revoked_at = NOW()
             WHERE id = $1`,
            [oldToken.id]
        );

        // Generate new refresh token
        const newRefreshToken = generateRefreshToken();
        const newHashedToken = hashRefreshToken(newRefreshToken);

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        // Store new refresh token
        await client.query(
            `INSERT INTO refresh_tokens
             (user_id, token_hash, expires_at)
             VALUES ($1, $2, $3)`,
            [oldToken.user_id, newHashedToken, expiresAt]
        );

        // Generate new access token
        const newAccessToken = generateAccessToken(oldToken.user_id);

        await client.query("COMMIT");

      // Set rotated refresh token in HttpOnly cookie
res.cookie("refreshToken", newRefreshToken, refreshCookieOptions);

// Return only the new access token
return res.status(200).json({
    message: "Access token refreshed successfully",
    accessToken: newAccessToken
});

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Refresh token rotation error:", error);

        return res.status(500).json({
            message: "Failed to refresh tokens"
        });

    } finally {
        client.release();
    }
};
// USER LOGOUT
export const logoutUser = async (
    req: Request,
    res: Response
) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            const hashedToken = hashRefreshToken(refreshToken);

            await pool.query(
                `UPDATE refresh_tokens
                 SET revoked_at = NOW()
                 WHERE token_hash = $1
                 AND revoked_at IS NULL`,
                [hashedToken]
            );
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: isProduction,
            sameSite: "lax",
            path: "/api/auth"
        });

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            message: "Logout failed"
        });
    }
};