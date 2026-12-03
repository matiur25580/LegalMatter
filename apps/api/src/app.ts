import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { ZodError } from "zod";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.js";
import { organizationRouter } from "./routes/organizations.js";
import { matterRouter } from "./routes/matters.js";
import { legalOperationsRouter } from "./routes/legalOperations.js";
import { preservationDiscoveryRouter } from "./routes/preservation-discovery.js";
import { contractSpendRouter } from "./routes/contracts-spend.js";
import { deadlineFilingRouter } from "./routes/deadline-filing.js";
export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.WEB_ORIGIN, credentials: true, methods: ["GET", "POST", "PATCH", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization", "X-Organization-Id"] }));
app.use(express.json({ limit: "100kb", strict: true }));
app.use(cookieParser());
app.get("/api/v1/health", (_req, res) => res.status(200).json({ status: "ok", service: "legalmatter-api", timestamp: new Date().toISOString() }));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/organizations", organizationRouter);
app.use("/api/v1/matters", matterRouter);
app.use("/api/v1/matters", legalOperationsRouter);
app.use("/api/v1/matters", preservationDiscoveryRouter);
app.use("/api/v1/matters", contractSpendRouter);
app.use("/api/v1/matters", deadlineFilingRouter);
app.use("/api/v1", (_req, res) => res.status(404).json({ error: { code: "ROUTE_NOT_FOUND", message: "The requested API route was not found." } }));
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) { res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "Request validation failed.", details: err.issues.map(i => ({ path: i.path.join("."), message: i.message })) } }); return; }
  if (err instanceof SyntaxError && "body" in err) { res.status(400).json({ error: { code: "INVALID_JSON", message: "Request body must contain valid JSON." } }); return; }
  if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) { res.status(409).json({ error: { code: "DUPLICATE_RESOURCE", message: "A resource with the supplied unique value already exists." } }); return; }
  const status = typeof err === "object" && err !== null && "status" in err && typeof err.status === "number" ? err.status : 500;
  res.status(status).json({ error: { code: status >= 500 ? "INTERNAL_ERROR" : "REQUEST_FAILED", message: status >= 500 ? "An unexpected server error occurred." : "The request could not be processed." } });
});
