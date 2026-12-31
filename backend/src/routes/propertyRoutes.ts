import express = require("express");
import {
    createProperty,
    getAllProperties,
    getPropertyById,
    updateProperty,
    deleteProperty,
    getMyProperties,
    getSimilarProperties
    
} from "../controllers/propertyController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: Property listing and management
 */

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all properties with filters and pagination
 *     tags: [Properties]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         example: Chennai
 *       - in: query
 *         name: property_type
 *         schema:
 *           type: string
 *         example: Apartment
 *       - in: query
 *         name: bedrooms
 *         schema:
 *           type: integer
 *         example: 2
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [newest, oldest, price_asc, price_desc]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Properties retrieved successfully
 */
router.get("/", getAllProperties);

/**
 * @swagger
 * /api/properties:
 *   post:
 *     summary: Create a property listing
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - property_type
 *               - listing_type
 *               - price
 *               - city
 *             properties:
 *               title:
 *                 type: string
 *                 example: 2BHK Apartment in Chennai
 *               description:
 *                 type: string
 *               property_type:
 *                 type: string
 *                 example: Apartment
 *               listing_type:
 *                 type: string
 *                 enum: [sale, rent]
 *               price:
 *                 type: number
 *                 example: 5000000
 *               city:
 *                 type: string
 *                 example: Chennai
 *               locality:
 *                 type: string
 *                 example: Sholinganallur
 *               address:
 *                 type: string
 *               bedrooms:
 *                 type: integer
 *                 example: 2
 *               bathrooms:
 *                 type: integer
 *                 example: 2
 *               area_sqft:
 *                 type: number
 *                 example: 1200
 *     responses:
 *       201:
 *         description: Property created successfully
 *       401:
 *         description: Authentication required
 */
router.post("/", authenticateToken, createProperty);
/**
 * @swagger
 * /api/properties/my:
 *   get:
 *     summary: Get properties created by the logged-in user
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User properties retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get("/my", authenticateToken, getMyProperties);
/**
 * @swagger
 * /api/properties/{id}/similar:
 *   get:
 *     summary: Get similar properties
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Property ID
 *     responses:
 *       200:
 *         description: Similar properties retrieved successfully
 *       400:
 *         description: Invalid property ID
 *       404:
 *         description: Property not found
 *       500:
 *         description: Failed to retrieve similar properties
 */
router.get("/:id/similar", getSimilarProperties);
/**
 * @swagger
 * /api/properties/{id}:
 *   get:
 *     summary: Get property details by ID
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Property retrieved successfully
 *       404:
 *         description: Property not found
 */
router.get("/:id", getPropertyById);

/**
 * @swagger
 * /api/properties/{id}:
 *   put:
 *     summary: Update your property listing
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               property_type:
 *                 type: string
 *               listing_type:
 *                 type: string
 *                 enum: [sale, rent]
 *               price:
 *                 type: number
 *               city:
 *                 type: string
 *               locality:
 *                 type: string
 *               address:
 *                 type: string
 *               bedrooms:
 *                 type: integer
 *               bathrooms:
 *                 type: integer
 *               area_sqft:
 *                 type: number
 *     responses:
 *       200:
 *         description: Property updated successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Property not found or not owned by user
 */
router.put("/:id", authenticateToken, updateProperty);

/**
 * @swagger
 * /api/properties/{id}:
 *   delete:
 *     summary: Delete your property listing
 *     tags: [Properties]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Property deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Property not found or not owned by user
 */
router.delete("/:id", authenticateToken, deleteProperty);

export default router;