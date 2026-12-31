
import dotenv = require("dotenv");
import path = require("path");
import { Pool } from "pg";

// Load .env from the backend folder
dotenv.config({
    path: path.resolve(__dirname, "../../.env")
});

console.log(
    "DATABASE_URL loaded:",
    Boolean(process.env.DATABASE_URL)
);

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not loaded. Check your .env file.");
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

export default pool;
