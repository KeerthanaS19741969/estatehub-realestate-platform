import crypto from "crypto";

// Generate a secure refresh token
export const generateRefreshToken = (): string => {
    return crypto.randomBytes(64).toString("hex");
};

// Hash refresh token before storing in database
export const hashRefreshToken = (token: string): string => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};