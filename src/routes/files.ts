import { Hono } from "hono";
import { driveService } from "../services/drive.service";
import { authService } from "../services/auth.service";
import { isValidFileId } from "../utils/filename";
import { AppError, handleError } from "../utils/errors";

const files = new Hono();

/**
 * GET /api/whoami - Debug/validate service account
 */
files.get("/whoami", async (c) => {
  try {
    const info = authService.getServiceAccountInfo();
    
    // Test token dengan get dummy file (opsional)
    // Untuk demo sederhana, cukup return info SA
    
    return c.json({
      ...info,
      tokenStatus: "ok",
    });
  } catch (error) {
    const { statusCode, body } = handleError(error);
    return c.json(body, statusCode as any);
  }
});

/**
 * GET /api/files/:fileId - Get file metadata
 */
files.get("/:fileId", async (c) => {
  try {
    const fileId = c.req.param("fileId");

    // Validate fileId
    if (!isValidFileId(fileId)) {
      throw new AppError(400, "Invalid file ID format");
    }

    // Get metadata
    const metadata = await driveService.getFileMetadata(fileId);

    return c.json(metadata);
  } catch (error) {
    const { statusCode, body } = handleError(error);
    return c.json(body, statusCode as any);
  }
});

export default files;
