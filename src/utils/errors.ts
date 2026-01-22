export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function mapGoogleDriveError(status: number, message?: string): AppError {
  switch (status) {
    case 401:
      return new AppError(500, "Auth misconfigured - invalid service account token");
    case 403:
      return new AppError(404, "File not accessible by service account");
    case 404:
      return new AppError(404, "File not found or no permission");
    case 416:
      return new AppError(416, "Range not satisfiable");
    case 429:
      return new AppError(429, "Too many requests - rate limited");
    default:
      return new AppError(500, message || "Google Drive API error");
  }
}

export function handleError(error: unknown) {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      body: {
        error: error.message,
        details: error.details,
      },
    };
  }

  console.error("Unexpected error:", error);
  return {
    statusCode: 500,
    body: {
      error: "Internal server error",
    },
  };
}
