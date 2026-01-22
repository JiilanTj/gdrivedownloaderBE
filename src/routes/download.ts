import { Hono } from "hono";
import { downloadService } from "../services/download.service";
import { isValidFileId } from "../utils/filename";
import { AppError, handleError } from "../utils/errors";

const download = new Hono();

/**
 * GET /api/download/:fileId - Download file from Google Drive
 * 
 * Query params (optional):
 * - inline: true/false (default: false) - untuk preview di browser vs download
 */
download.get("/:fileId", async (c) => {
  try {
    const fileId = c.req.param("fileId");
    const inline = c.req.query("inline") === "true";

    // Validate fileId
    if (!isValidFileId(fileId)) {
      throw new AppError(400, "Invalid file ID format");
    }

    // Prepare download response (with streaming)
    const response = await downloadService.prepareDownloadResponse(fileId, inline);

    return response;
  } catch (error) {
    const { statusCode, body } = handleError(error);
    return c.json(body, statusCode as any);
  }
});

/**
 * POST /api/download-link - Generate signed download link (TODO/Optional)
 * 
 * Body:
 * {
 *   "fileId": "1Abc...",
 *   "ttlSeconds": 300
 * }
 */
download.post("/link", async (c) => {
  try {
    // TODO: Implement signed link dengan JWT/HMAC
    // Untuk sekarang, return placeholder
    
    const body = await c.req.json();
    const { fileId, ttlSeconds = 300 } = body;

    if (!fileId || !isValidFileId(fileId)) {
      throw new AppError(400, "Invalid or missing file ID");
    }

    // Generate token (placeholder - implement with JWT)
    const token = "placeholder-token";
    const link = `/api/download/${fileId}?token=${token}`;

    return c.json({
      fileId,
      link,
      expiresIn: ttlSeconds,
      expiresAt: new Date(Date.now() + ttlSeconds * 1000).toISOString(),
    });
  } catch (error) {
    const { statusCode, body } = handleError(error);
    return c.json(body, statusCode as any);
  }
});

export default download;
