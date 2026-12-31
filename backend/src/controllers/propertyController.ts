
import { Request, Response } from "express";
import pool from "../config/database";
import { AuthRequest } from "../middleware/authMiddleware";

// CREATE PROPERTY
export const createProperty = async (
    req: AuthRequest,
    res: Response
) => {

    try {
        const {
            title,
            description,
            property_type,
            listing_type,
            price,
            city,
            locality,
            address,
            bedrooms,
            bathrooms,
            area_sqft
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !property_type ||
            !listing_type ||
            price === undefined ||
            !city
        ) {
            return res.status(400).json({
                message: "Please provide all required property details"
            });
        }

        if (
            typeof title !== "string" ||
            typeof property_type !== "string" ||
            typeof listing_type !== "string" ||
            typeof city !== "string"
        ) {
            return res.status(400).json({
                message: "Invalid property details"
            });
        }

        if (!["sale", "rent"].includes(listing_type)) {
            return res.status(400).json({
                message: "Listing type must be sale or rent"
            });
        }

        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
            return res.status(400).json({
                message: "Price must be a valid non-negative number"
            });
        }

        // Save property in PostgreSQL
        const result = await pool.query(
            `INSERT INTO properties
            (
                owner_id,
                title,
                description,
                property_type,
                listing_type,
                price,
                city,
                locality,
                address,
                bedrooms,
                bathrooms,
                area_sqft
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *`,
            [
                req.userId,
                title.trim(),
                description || null,
                property_type,
                listing_type,
                numericPrice,
                city.trim(),
                locality || null,
                address || null,
                bedrooms ?? null,
                bathrooms ?? null,
                area_sqft ?? null
            ]
        );

        return res.status(201).json({
            message: "Property created successfully",
            property: result.rows[0]
        });

    } catch (error) {

        console.error("Create property error:", error);

        return res.status(500).json({
            message: "Failed to create property"
        });
    }
};

// GET ALL PROPERTIES WITH SEARCH AND FILTERS
export const getAllProperties = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        // 1. Pagination
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const offset = (page - 1) * limit;

        // 2. Read search and filter values
        const city =
            typeof req.query.city === "string"
                ? req.query.city.trim()
                : "";

        const propertyType =
            typeof req.query.property_type === "string"
                ? req.query.property_type.trim()
                : "";

        const bedrooms =
            typeof req.query.bedrooms === "string"
                ? Number(req.query.bedrooms)
                : undefined;

        const minPrice =
            typeof req.query.minPrice === "string"
                ? Number(req.query.minPrice)
                : undefined;

        const maxPrice =
            typeof req.query.maxPrice === "string"
                ? Number(req.query.maxPrice)
                : undefined;

        // 3. Validate filters
        if (
            (bedrooms !== undefined &&
                (!Number.isInteger(bedrooms) || bedrooms < 0)) ||
            (minPrice !== undefined &&
                (!Number.isFinite(minPrice) || minPrice < 0)) ||
            (maxPrice !== undefined &&
                (!Number.isFinite(maxPrice) || maxPrice < 0))
        ) {
            return res.status(400).json({
                message: "Invalid filter values"
            });
        }

        if (
            minPrice !== undefined &&
            maxPrice !== undefined &&
            minPrice > maxPrice
        ) {
            return res.status(400).json({
                message: "Minimum price cannot exceed maximum price"
            });
        }

        // 4. Build SQL conditions safely
        const conditions: string[] = ["status = 'active'"];
        const values: (string | number)[] = [];

        const addFilter = (
            condition: string,
            value: string | number
        ) => {
            values.push(value);
            conditions.push(
                condition.replace("?", `$${values.length}`)
            );
        };

      if (city) {
    values.push(city);

    conditions.push(
        `(LOWER(city) = LOWER($${values.length})
        OR LOWER(locality) = LOWER($${values.length}))`
    );
}

        if (propertyType) {
            addFilter(
                "LOWER(property_type) = LOWER(?)",
                propertyType
            );
        }

        if (bedrooms !== undefined) {
            addFilter("bedrooms = ?", bedrooms);
        }

        if (minPrice !== undefined) {
            addFilter("price >= ?", minPrice);
        }

        if (maxPrice !== undefined) {
            addFilter("price <= ?", maxPrice);
        }

        const whereClause = conditions.join(" AND ");

        // 5. Sorting
        const sortOptions: Record<string, string> = {
            newest: "created_at DESC",
            oldest: "created_at ASC",
            price_asc: "price ASC",
            price_desc: "price DESC"
        };

        const sortBy =
            typeof req.query.sortBy === "string"
                ? req.query.sortBy
                : "newest";

        const orderBy = sortOptions[sortBy];

        if (!orderBy) {
            return res.status(400).json({
                message: "Invalid sorting option"
            });
        }

        // 6. Get matching properties
   const result = await pool.query(
    `SELECT
        p.*,
        (
            SELECT pi.image_url
            FROM property_images pi
            WHERE pi.property_id = p.id
            ORDER BY pi.sort_order ASC
            LIMIT 1
        ) AS image_url
     FROM properties p
     WHERE ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${values.length + 1}
     OFFSET $${values.length + 2}`,
    [...values, limit, offset]
);

        // 7. Count matching properties
        const countResult = await pool.query(
            `SELECT COUNT(*)
             FROM properties
             WHERE ${whereClause}`,
            values
        );

        const totalProperties = Number(
            countResult.rows[0].count
        );

        // 8. Send response
        return res.status(200).json({
            message: "Properties retrieved successfully",
            pagination: {
                currentPage: page,
                limit,
                totalProperties,
                totalPages: Math.ceil(totalProperties / limit)
            },
            filters: {
                city: city || null,
                property_type: propertyType || null,
                bedrooms: bedrooms ?? null,
                minPrice: minPrice ?? null,
                maxPrice: maxPrice ?? null,
                sortBy
            },
            properties: result.rows
        });

    } catch (error) {
        console.error("Get properties error:", error);

        return res.status(500).json({
            message: "Failed to retrieve properties"
        });
    }
};

 // GET PROPERTY BY ID
export const getPropertyById = async (
    req: AuthRequest,
    res: Response
) => {
    try {
     const id = req.params.id;

if (typeof id !== "string") {
    return res.status(400).json({
        message: "Invalid property ID"
    });
}

        // Validate UUID
        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(id)) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        // Find property in database
  const result = await pool.query(
    `SELECT
        p.*,
        (
            SELECT pi.image_url
            FROM property_images pi
            WHERE pi.property_id = p.id
            ORDER BY pi.sort_order ASC
            LIMIT 1
        ) AS image_url,
        (
            SELECT COALESCE(
                json_agg(pi.image_url ORDER BY pi.sort_order),
                '[]'::json
            )
            FROM property_images pi
            WHERE pi.property_id = p.id
        ) AS images
     FROM properties p
     WHERE p.id = $1 AND p.status = 'active'`,
    [id]
);

        // Check whether property exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        return res.status(200).json({
            message: "Property retrieved successfully",
            property: result.rows[0]
        });

    } catch (error) {
        console.error("Get property by ID error:", error);

        return res.status(500).json({
            message: "Failed to retrieve property"
        });
    }
};

 // UPDATE PROPERTY
export const updateProperty = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const id = req.params.id;

        // Validate property ID
        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(id)) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        // Get updated details from request body
        const {
            title,
            description,
            property_type,
            listing_type,
            price,
            city,
            locality,
            address,
            bedrooms,
            bathrooms,
            area_sqft
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !property_type ||
            !listing_type ||
            price === undefined ||
            !city
        ) {
            return res.status(400).json({
                message: "Please provide all required property details"
            });
        }

        if (
            typeof title !== "string" ||
            typeof property_type !== "string" ||
            typeof listing_type !== "string" ||
            typeof city !== "string" ||
            !title.trim() ||
            !property_type.trim() ||
            !city.trim()
        ) {
            return res.status(400).json({
                message: "Invalid property details"
            });
        }

        if (!["sale", "rent"].includes(listing_type)) {
            return res.status(400).json({
                message: "Listing type must be sale or rent"
            });
        }

        const numericPrice = Number(price);

        if (!Number.isFinite(numericPrice) || numericPrice < 0) {
            return res.status(400).json({
                message: "Invalid property price"
            });
        }

        // Update only if the logged-in user owns the property
        const result = await pool.query(
            `UPDATE properties
             SET title = $1,
                 description = $2,
                 property_type = $3,
                 listing_type = $4,
                 price = $5,
                 city = $6,
                 locality = $7,
                 address = $8,
                 bedrooms = $9,
                 bathrooms = $10,
                 area_sqft = $11,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $12 AND owner_id = $13
             RETURNING *`,
            [
                title.trim(),
                description || null,
                property_type,
                listing_type,
                numericPrice,
                city.trim(),
                locality || null,
                address || null,
                bedrooms ?? null,
                bathrooms ?? null,
                area_sqft ?? null,
                id,
                req.userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found or you are not the owner"
            });
        }

        return res.status(200).json({
            message: "Property updated successfully",
            property: result.rows[0]
        });

    } catch (error) {
        console.error("Update property error:", error);

        return res.status(500).json({
            message: "Failed to update property"
        });
    }
};

// DELETE PROPERTY (SOFT DELETE)
export const deleteProperty = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const id = req.params.id;

        // Validate property ID
        if (typeof id !== "string") {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        const uuidPattern =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidPattern.test(id)) {
            return res.status(400).json({
                message: "Invalid property ID"
            });
        }

        // Mark property as inactive only if the user owns it
        const result = await pool.query(
            `UPDATE properties
             SET status = 'inactive',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1
               AND owner_id = $2
               AND status = 'active'
             RETURNING *`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found or you are not the owner"
            });
        }

        return res.status(200).json({
            message: "Property deleted successfully",
            property: result.rows[0]
        });

    } catch (error) {
        console.error("Delete property error:", error);

        return res.status(500).json({
            message: "Failed to delete property"
        });
    }
};

// GET MY PROPERTIES
export const getMyProperties = async (
    req: AuthRequest,
    res: Response
) => {
    try {
       const result = await pool.query(
    `SELECT
        p.*,
        (
            SELECT pi.image_url
            FROM property_images pi
            WHERE pi.property_id = p.id
            ORDER BY pi.sort_order ASC
            LIMIT 1
        ) AS image_url
     FROM properties p
     WHERE p.owner_id = $1
     AND p.status = 'active'
     ORDER BY p.created_at DESC`,
    [req.userId]
);

        return res.status(200).json({
            message: "My properties retrieved successfully",
            totalProperties: result.rows.length,
            properties: result.rows
        });

    } catch (error) {
        console.error("Get my properties error:", error);

        return res.status(500).json({
            message: "Failed to retrieve your properties"
        });
    }
};
export const getSimilarProperties = async (
    req: Request,
    res: Response
) => {
    try {
        const { id } = req.params;

        // Find the original property
        const propertyResult = await pool.query(
            `SELECT city, property_type, bedrooms, price
             FROM properties
             WHERE id = $1 AND status = 'active'`,
            [id]
        );

        if (propertyResult.rows.length === 0) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        const property = propertyResult.rows[0];

        // Find similar properties
        const result = await pool.query(
            `SELECT *
             FROM properties
             WHERE id != $1
             AND status = 'active'
             AND LOWER(city) = LOWER($2)
             AND LOWER(property_type) = LOWER($3)
             AND bedrooms = $4
             AND price BETWEEN $5 * 0.8 AND $5 * 1.2
             ORDER BY created_at DESC
             LIMIT 5`,
            [
                id,
                property.city,
                property.property_type,
                property.bedrooms,
                property.price
            ]
        );

        return res.status(200).json({
            message: "Similar properties fetched successfully",
            total: result.rows.length,
            properties: result.rows
        });

    } catch (error) {
        console.error("Similar properties error:", error);

        return res.status(500).json({
            message: "Unable to fetch similar properties"
        });
    }
};
