import app from "./src/server";

const port = parseInt(process.env.PORT || "4000", 10);

console.log(`🚀 Google Drive Download API running on http://localhost:${port}`);
console.log(`📝 Endpoints:`);
console.log(`   - GET  /health`);
console.log(`   - GET  /api/files/whoami`);
console.log(`   - GET  /api/files/:fileId`);
console.log(`   - GET  /api/download/:fileId`);
console.log(`   - POST /api/download/link`);

export default {
  port,
  fetch: app.fetch,
};