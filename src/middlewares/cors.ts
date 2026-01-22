import { cors as honoCors } from "hono/cors";

/**
 * CORS Middleware Configuration
 */
export function getCorsMiddleware() {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

  // Jika tidak ada allowed origins, allow all (development only!)
  const origins = allowedOrigins.length > 0 ? allowedOrigins : ["*"];

  return honoCors({
    origin: origins,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Length", "Content-Disposition"],
    maxAge: 3600,
    credentials: true,
  });
}
