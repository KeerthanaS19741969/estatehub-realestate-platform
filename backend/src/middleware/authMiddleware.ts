
import { Request, Response, NextFunction } from "express";
import jwt = require("jsonwebtoken");

// Extend Express Request
export interface AuthRequest extends Request {
    userId?: string;
}

// Verify JWT token
export const authenticateToken = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {

    try {
        // 1. Get token from request header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Token is required."
            });
        }

        // 2. Extract token
        const token = authHeader.split(" ")[1];

        // 3. Get JWT secret
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            return res.status(500).json({
                message: "JWT secret is not configured"
            });
        }

        // 4. Verify token
        const decoded = jwt.verify(token, secret);

        if (typeof decoded === "string" || !decoded.userId) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        // 5. Store user ID in request
        req.userId = decoded.userId;

        // 6. Continue to the next function
        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};
