import { Hono } from "hono";
import { logger } from "./middlewares/logger";
import { getCorsMiddleware } from "./middlewares/cors";

// Routes
import health from "./routes/health";
import files from "./routes/files";
import download from "./routes/download";

const app = new Hono();

// Global Middlewares
app.use("*", getCorsMiddleware());
app.use("*", logger);

// Routes
app.route("/health", health);
app.route("/api/files", files);
app.route("/api/download", download);

// Root endpoint
app.get("/", (c) => {
  return c.json({
    service: "Google Drive Download API",
    version: "1.0.0",
    endpoints: {
      health: "GET /health",
      whoami: "GET /api/files/whoami",
      fileMetadata: "GET /api/files/:fileId",
      download: "GET /api/download/:fileId",
      downloadLink: "POST /api/download/link",
    },
  });
});

// 404 handler
app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

// Error handler
app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json(
    {
      error: "Internal server error",
      message: err.message,
    },
    500
  );
});

export default app;
