
import express from "express";
import { upload } from "../config/upload";
import { authenticateToken, AuthRequest } from "../middleware/authMiddleware";
import pool from "../config/database";

const router = express.Router();

router.post(
    "/",
    authenticateToken,
    upload.array("images", 5),
    async (req: AuthRequest, res) => {
        try {
            const files = req.files as Express.Multer.File[];

            if (!files || files.length === 0) {
                return res.status(400).json({
                    message: "Please upload at least one image."
                });
            }

            const { property_id } = req.body;

            if (!property_id) {
                return res.status(400).json({
                    message: "Property ID is required."
                });
            }

            const property = await pool.query(
                `SELECT id FROM properties
                 WHERE id = $1
                 AND owner_id = $2
                 AND status = 'active'`,
                [property_id, req.userId]
            );

            if (property.rows.length === 0) {
                return res.status(404).json({
                    message: "Property not found or unauthorized."
                });
            }

            const existingImages = await pool.query(
                `SELECT COALESCE(MAX(sort_order), 0) AS max_order
                 FROM property_images
                 WHERE property_id = $1`,
                [property_id]
            );

            let sortOrder = Number(existingImages.rows[0].max_order);

            const imageUrls: string[] = [];

            for (const file of files) {
                sortOrder++;

                const imageUrl = `/uploads/${file.filename}`;

                await pool.query(
                    `INSERT INTO property_images
                     (property_id, image_url, sort_order)
                     VALUES ($1, $2, $3)`,
                    [property_id, imageUrl, sortOrder]
                );

                imageUrls.push(imageUrl);
            }

            return res.status(201).json({
                message: "Property images uploaded successfully",
                totalImages: imageUrls.length,
                imageUrls
            });

        } catch (error) {
            console.error("Image upload error:", error);

            return res.status(500).json({
                message: "Image upload failed."
            });
        }
    }
);
/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload multiple property images
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - property_id
 *               - images
 *             properties:
 *               property_id:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the property
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Upload up to 5 images
 *     responses:
 *       201:
 *         description: Property images uploaded successfully
 *       400:
 *         description: Missing images or property ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Property not found or unauthorized
 *       500:
 *         description: Image upload failed
 */

export default router;
