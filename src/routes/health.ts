import { Hono } from "hono";

const health = new Hono();

/**
 * GET /health - Health check endpoint
 */
health.get("/", (c) => {
  return c.json({
    ok: true,
    service: "drive-download-api",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export default health;
