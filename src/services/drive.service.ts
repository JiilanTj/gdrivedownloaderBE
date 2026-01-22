import { authService } from "./auth.service";
import { AppError, mapGoogleDriveError } from "../utils/errors";

export interface FileMetadata {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
}

/**
 * DriveService - Wrapper untuk Google Drive API
 */
export class DriveService {
  private readonly baseUrl = "https://www.googleapis.com/drive/v3";

  /**
   * Get file metadata dari Google Drive
   */
  async getFileMetadata(fileId: string): Promise<FileMetadata> {
    const token = await authService.getAccessToken();
    
    // Fields yang diambil
    const fields = "id,name,mimeType,size,modifiedTime";
    
    const url = `${this.baseUrl}/files/${fileId}?fields=${fields}&supportsAllDrives=true`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Drive API error (metadata): ${response.status} - ${errorText}`);
      throw mapGoogleDriveError(response.status, errorText);
    }

    const data = await response.json();
    return data as FileMetadata;
  }

  /**
   * Download file sebagai stream dari Google Drive
   * Returns Response object dengan body stream
   */
  async downloadFileStream(fileId: string): Promise<Response> {
    const token = await authService.getAccessToken();
    
    const url = `${this.baseUrl}/files/${fileId}?alt=media&supportsAllDrives=true`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Drive API error (download): ${response.status} - ${errorText}`);
      throw mapGoogleDriveError(response.status, errorText);
    }

    return response;
  }

  /**
   * Check if service account has access to file
   */
  async hasAccess(fileId: string): Promise<boolean> {
    try {
      await this.getFileMetadata(fileId);
      return true;
    } catch (error) {
      if (error instanceof AppError && (error.statusCode === 404 || error.statusCode === 403)) {
        return false;
      }
      throw error;
    }
  }
}

// Singleton instance
export const driveService = new DriveService();
