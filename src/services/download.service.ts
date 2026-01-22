import { driveService } from "./drive.service";
import { getContentDisposition } from "../utils/filename";
import { AppError } from "../utils/errors";

/**
 * DownloadService - Handle download logic & security
 */
export class DownloadService {
  private readonly maxDownloadMB: number;
  private readonly allowedMimeTypes: string[] | null;

  constructor() {
    this.maxDownloadMB = parseInt(process.env.MAX_DOWNLOAD_MB || "0", 10);
    // Kalau mau restrict mime type, set di sini (null = allow all)
    this.allowedMimeTypes = null;
  }

  /**
   * Validate file sebelum download
   */
  async validateDownload(fileId: string): Promise<void> {
    const metadata = await driveService.getFileMetadata(fileId);

    // Check size limit (jika diset)
    if (this.maxDownloadMB > 0 && metadata.size) {
      const fileSizeMB = parseInt(metadata.size) / (1024 * 1024);
      if (fileSizeMB > this.maxDownloadMB) {
        throw new AppError(
          413,
          `File too large (${fileSizeMB.toFixed(2)}MB). Maximum: ${this.maxDownloadMB}MB`
        );
      }
    }

    // Check mime type (jika diset allowlist)
    if (this.allowedMimeTypes && !this.allowedMimeTypes.includes(metadata.mimeType)) {
      throw new AppError(
        415,
        `File type not allowed: ${metadata.mimeType}`
      );
    }
  }

  /**
   * Prepare download response dengan proper headers
   */
  async prepareDownloadResponse(fileId: string, inline = false): Promise<Response> {
    // 1. Get metadata untuk filename & mime type
    const metadata = await driveService.getFileMetadata(fileId);

    // 2. Validate (opsional, bisa dimatikan untuk performa)
    // await this.validateDownload(fileId);

    // 3. Get file stream dari Drive
    const driveResponse = await driveService.downloadFileStream(fileId);

    // 4. Prepare headers
    const headers = new Headers();
    
    // Content-Type
    const contentType = metadata.mimeType || "application/octet-stream";
    headers.set("Content-Type", contentType);

    // Content-Disposition (with sanitized filename)
    const disposition = getContentDisposition(metadata.name, inline);
    headers.set("Content-Disposition", disposition);

    // Content-Length (jika ada)
    if (metadata.size) {
      headers.set("Content-Length", metadata.size);
    }

    // Cache control (optional)
    headers.set("Cache-Control", "private, max-age=0");

    // 5. Return response dengan stream body
    return new Response(driveResponse.body, {
      status: 200,
      headers,
    });
  }
}

// Singleton instance
export const downloadService = new DownloadService();
