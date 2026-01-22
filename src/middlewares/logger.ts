import type { Context, Next } from "hono";

/**
 * Request Logger Middleware
 */
export async function logger(c: Context, next: Next) {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  
  // Set request ID di context (bisa dipakai di handler)
  c.set("requestId", requestId);

  // Log request
  console.log(`[${requestId}] → ${c.req.method} ${c.req.path}`);

  await next();

  // Log response
  const duration = Date.now() - start;
  const status = c.res.status;
  const statusEmoji = status >= 500 ? "❌" : status >= 400 ? "⚠️" : "✅";
  
  console.log(
    `[${requestId}] ${statusEmoji} ${c.req.method} ${c.req.path} - ${status} (${duration}ms)`
  );
}
