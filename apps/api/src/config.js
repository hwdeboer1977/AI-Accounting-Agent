// apps/api/src/config.js
// Central config. All paths resolve relative to the api package root.
import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const API_ROOT = path.resolve(__dirname, "..");

function resolveFromRoot(p, fallback) {
  return path.resolve(API_ROOT, p || fallback);
}

export const config = {
  port: Number(process.env.PORT) || 4000,

  openaiApiKey: process.env.OPENAI_API_KEY || "",

  auth: {
    email: process.env.DEMO_EMAIL || "demo@accounting.dev",
    password: process.env.DEMO_PASSWORD || "demo1234",
    jwtSecret: process.env.JWT_SECRET || "dev-insecure-secret",
    // Long-lived tokens are fine for a single-account demo.
    tokenTtl: "7d",
  },

  dbFile: resolveFromRoot(process.env.DB_FILE, "data/accounting.db"),
  storageDir: resolveFromRoot(process.env.STORAGE_DIR, "storage"),
};
