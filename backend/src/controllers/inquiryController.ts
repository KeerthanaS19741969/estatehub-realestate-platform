
import { Response } from "express";
import pool from "../config/database";
import { AuthRequest } from "../middleware/authMiddleware";

// CREATE PROPERTY INQUIRY
export const createInquiry = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const { property_id, message } = req.body;

        // Validate input
        if (!property_id || !message) {
            return res.status(400).json({
                message: "Property ID and message are required"
            });
        }

        if (
            typeof property_id !== "string" ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "Invalid inquiry details"
            });
        }

        // Validate property UUID
        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(property_id)) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        if (message.trim().length > 1000) {
            return res.status(400).json({
                message: "Message cannot exceed 1000 characters"
            });
        }

        // Check whether property exists and is active
        const propertyResult = await pool.query(
            `SELECT id, owner_id
             FROM properties
             WHERE id = $1 AND status = 'active'`,
            [property_id]
        );

        if (propertyResult.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found or unavailable"
            });
        }

        // Prevent owner from inquiring about their own property
        if (propertyResult.rows[0].owner_id === req.userId) {
            return res.status(400).json({
                message: "You cannot inquire about your own property"
            });
        }

        // Save inquiry
        const result = await pool.query(
            `INSERT INTO inquiries
             (property_id, sender_id, message)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [property_id, req.userId, message.trim()]
        );

        return res.status(201).json({
            message: "Inquiry submitted successfully",
            inquiry: result.rows[0]
        });

    } catch (error: any) {
        // Duplicate inquiry
        if (error.code === "23505") {
            return res.status(409).json({
                message: "You have already submitted an inquiry for this property"
            });
        }

        console.error("Create inquiry error:", error);

        return res.status(500).json({
            message: "Failed to submit inquiry"
        });
    }
};
// GET INQUIRIES RECEIVED BY PROPERTY OWNER
export const getMyPropertyInquiries = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const result = await pool.query(
            `SELECT
                i.id AS inquiry_id,
                i.message,
                i.created_at AS inquiry_date,
                p.id AS property_id,
                p.title AS property_title,
                u.id AS buyer_id,
                u.name AS buyer_name,
                u.email AS buyer_email
             FROM inquiries i
             JOIN properties p
                ON i.property_id = p.id
             JOIN users u
                ON i.sender_id = u.id
             WHERE p.owner_id = $1
             ORDER BY i.created_at DESC`,
            [req.userId]
        );

        return res.status(200).json({
            message: "Received inquiries fetched successfully",
            total: result.rows.length,
            inquiries: result.rows
        });

    } catch (error) {
        console.error("Get inquiries error:", error);

        return res.status(500).json({
            message: "Failed to fetch inquiries"
        });
    }
};
