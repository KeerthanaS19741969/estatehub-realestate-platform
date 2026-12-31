import cors = require("cors");
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger";
import { authenticateToken, AuthRequest } from "./middleware/authMiddleware";
import dotenv = require("dotenv");
import cookieParser from "cookie-parser";
// Load .env FIRST
dotenv.config({ path: `${process.cwd()}/.env` });

import express = require("express");
import path from "path";
import pool from "./config/database";
import authRoutes from "./routes/authRoutes";
import propertyRoutes from "./routes/propertyRoutes";
import inquiryRoutes from "./routes/inquiryRoutes";
import uploadRoutes from "./routes/uploadRoutes";
const app = express();
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(cors({
    origin: "http://localhost:3001",
    credentials: true
}));
const PORT = Number(process.env.PORT) || 3000;

// Middleware
app.use(express.json());
app.use(cookieParser());
// Swagger API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/upload", uploadRoutes);
// Protected test API
// Protected Profile API
app.get(
    "/api/auth/profile",
    authenticateToken,
    async (req: AuthRequest, res) => {
        try {
            const result = await pool.query(
                "SELECT id, name, email FROM users WHERE id = $1",
                [req.userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json({
                message: "Profile fetched successfully",
                user: result.rows[0]
            });

        } catch (error) {
            console.error("Profile Error:", error);

            res.status(500).json({
                message: "Unable to fetch profile"
            });
        }
    }
);
// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Real Estate Backend is Running Successfully!"
    });
});

// Test PostgreSQL connection
app.get("/api/health/db", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.status(200).json({
            message: "PostgreSQL Connected Successfully!",
            time: result.rows[0].now
        });

    } catch (error) {
        console.error("Database Error:", error);

        res.status(500).json({
            message: "Database Connection Failed"
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
