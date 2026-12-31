import express = require("express");
import rateLimit from "express-rate-limit";
import {
    createInquiry,
    getMyPropertyInquiries
} from "../controllers/inquiryController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = express.Router();

const inquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many inquiries. Please try again after 15 minutes."
    }
});

/**
 * @swagger
 * tags:
 *   name: Inquiries
 *   description: Property inquiry management
 */

/**
 * @swagger
 * /api/inquiries:
 *   post:
 *     summary: Submit an inquiry about a property
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - property_id
 *               - message
 *             properties:
 *               property_id:
 *                 type: string
 *                 format: uuid
 *                 example: 9574e917-9a8c-4ea0-81bf-9e4b4e260620
 *               message:
 *                 type: string
 *                 example: I am interested in this property. Is it available?
 *     responses:
 *       201:
 *         description: Inquiry submitted successfully
 *       400:
 *         description: Invalid inquiry details
 *       401:
 *         description: Authentication required
 *       409:
 *         description: Duplicate inquiry
 *       429:
 *         description: Too many inquiries
 */
router.post("/", authenticateToken, inquiryLimiter, createInquiry);

/**
 * @swagger
 * /api/inquiries/received:
 *   get:
 *     summary: View inquiries received for your properties
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Received inquiries retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get("/received", authenticateToken, getMyPropertyInquiries);

export default router;