/**
 * AuthService - Generate Google OAuth2 Access Token dari Service Account
 * Menggunakan JWT assertion (RS256) untuk exchange token
 */

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

export class AuthService {
  private tokenCache: TokenCache | null = null;
  private readonly serviceAccountEmail: string;
  private readonly privateKey: string;
  private readonly scope: string;

  constructor() {
    this.serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || "";
    // Handle multiline private key dari env
    this.privateKey = (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
    this.scope = process.env.GOOGLE_DRIVE_SCOPE || "https://www.googleapis.com/auth/drive.readonly";

    if (!this.serviceAccountEmail || !this.privateKey) {
      throw new Error("Missing GOOGLE_SERVICE_ACCOUNT_EMAIL or GOOGLE_PRIVATE_KEY in environment");
    }
  }

  /**
   * Get valid access token (dengan caching)
   */
  async getAccessToken(): Promise<string> {
    // Cek cache
    if (this.tokenCache && this.tokenCache.expiresAt > Date.now()) {
      return this.tokenCache.accessToken;
    }

    // Generate new token
    const token = await this.fetchNewToken();
    
    // Cache token (expire 5 menit lebih awal untuk safety)
    this.tokenCache = {
      accessToken: token.access_token,
      expiresAt: Date.now() + (token.expires_in - 300) * 1000,
    };

    return token.access_token;
  }

  /**
   * Fetch new token dari Google OAuth2
   */
  private async fetchNewToken(): Promise<{ access_token: string; expires_in: number }> {
    // 1. Create JWT assertion
    const jwt = await this.createJWTAssertion();

    // 2. Exchange JWT untuk access token
    const tokenEndpoint = "https://oauth2.googleapis.com/token";
    
    const response = await fetch(tokenEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get access token: ${response.status} - ${error}`);
    }

    const data = await response.json() as { access_token: string; expires_in: number };
    return data;
  }

  /**
   * Create JWT assertion (RS256) untuk Google OAuth2
   */
  private async createJWTAssertion(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    
    const header = {
      alg: "RS256",
      typ: "JWT",
    };

    const payload = {
      iss: this.serviceAccountEmail,
      scope: this.scope,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600, // 1 jam
    };

    // Base64URL encode header dan payload
    const encodedHeader = this.base64urlEncode(JSON.stringify(header));
    const encodedPayload = this.base64urlEncode(JSON.stringify(payload));
    const signatureInput = `${encodedHeader}.${encodedPayload}`;

    // Sign dengan private key (RS256)
    const signature = await this.signRS256(signatureInput);
    
    return `${signatureInput}.${signature}`;
  }

  /**
   * Sign dengan RS256 menggunakan Web Crypto API
   */
  private async signRS256(data: string): Promise<string> {
    // Import private key
    const pemContents = this.privateKey
      .replace(/-----BEGIN PRIVATE KEY-----/, "")
      .replace(/-----END PRIVATE KEY-----/, "")
      .replace(/\s/g, "");

    const binaryKey = Buffer.from(pemContents, "base64");

    const cryptoKey = await crypto.subtle.importKey(
      "pkcs8",
      binaryKey,
      {
        name: "RSASSA-PKCS1-v1_5",
        hash: "SHA-256",
      },
      false,
      ["sign"]
    );

    // Sign data
    const encoder = new TextEncoder();
    const signature = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      encoder.encode(data)
    );

    // Base64URL encode signature
    return this.base64urlEncode(signature);
  }

  /**
   * Base64URL encode (tanpa padding)
   */
  private base64urlEncode(data: string | ArrayBuffer): string {
    let base64: string;
    
    if (typeof data === "string") {
      base64 = btoa(data);
    } else {
      const bytes = new Uint8Array(data);
      base64 = btoa(String.fromCharCode(...bytes));
    }

    return base64
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=/g, "");
  }

  /**
   * Get service account info (untuk debug)
   */
  getServiceAccountInfo() {
    return {
      serviceAccount: this.serviceAccountEmail,
      scope: this.scope,
      tokenStatus: this.tokenCache && this.tokenCache.expiresAt > Date.now() ? "cached" : "expired",
    };
  }
}

// Singleton instance
export const authService = new AuthService();
