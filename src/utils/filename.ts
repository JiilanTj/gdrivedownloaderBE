/**
 * Sanitize filename untuk Content-Disposition header
 * Hapus karakter berbahaya: \ / : * ? " < > |
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || filename.trim() === "") {
    return "download";
  }

  // Hapus karakter berbahaya
  const sanitized = filename
    .replace(/[\\/:*?"<>|]/g, "_")
    .trim();

  return sanitized || "download";
}

/**
 * Validate Google Drive file ID format
 * Format typical: alphanumeric, dash, underscore (panjang ~33-44 karakter)
 */
export function isValidFileId(fileId: string): boolean {
  if (!fileId || typeof fileId !== "string") {
    return false;
  }

  // Google Drive file ID biasanya alphanumeric + - dan _
  const fileIdRegex = /^[a-zA-Z0-9_-]{20,50}$/;
  return fileIdRegex.test(fileId);
}

/**
 * Generate Content-Disposition header
 */
export function getContentDisposition(filename: string, inline = false): string {
  const sanitized = sanitizeFilename(filename);
  const disposition = inline ? "inline" : "attachment";
  
  // Encode filename untuk mendukung karakter non-ASCII
  const encodedFilename = encodeURIComponent(sanitized);
  
  return `${disposition}; filename="${sanitized}"; filename*=UTF-8''${encodedFilename}`;
}
