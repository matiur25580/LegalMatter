import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: z.string().url().default("http://localhost:5173"),
  MONGODB_URI: z.string().min(1).default("mongodb://127.0.0.1:27017/legalmatter"),
  JWT_ACCESS_SECRET: z.string().min(32).default("legalmatter-local-development-secret-change-me"),
  JWT_ISSUER: z.string().min(1).default("legalmatter-api"),
  JWT_AUDIENCE: z.string().min(1).default("legalmatter-web"),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(300).max(900).default(600),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(14)
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
if (parsed.data.NODE_ENV === "production" && parsed.data.JWT_ACCESS_SECRET === "legalmatter-local-development-secret-change-me") {
  throw new Error("JWT_ACCESS_SECRET must be explicitly configured in production.");
}
export const env = parsed.data;
