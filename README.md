# Google Drive Download API (Bun + Hono)

Backend API untuk download file dari Google Drive menggunakan Service Account - tanpa perlu buka Google Drive UI atau login Google.

## 🎯 Fitur

- ✅ Download file Google Drive via Service Account
- ✅ Streaming download (tidak buffer ke memory)
- ✅ Support Shared Drive
- ✅ Metadata file (nama, ukuran, mime type)
- ✅ Validasi & sanitasi filename
- ✅ CORS support untuk frontend
- ✅ Request logging
- ✅ Error handling yang proper

## 🚀 Setup

### 1. Enable Google Drive API

1. Buka [Google Cloud Console](https://console.cloud.google.com)
2. Buat project baru atau pilih existing project
3. Enable **Google Drive API**:
   - Navigation menu → APIs & Services → Library
   - Search "Google Drive API" → Enable

### 2. Create Service Account

1. Navigation menu → IAM & Admin → Service Accounts
2. Click "Create Service Account"
3. Isi nama (contoh: `drive-downloader`)
4. Skip role assignment (tidak perlu role khusus)
5. Click "Create Key" → JSON format
6. Download file JSON

### 3. Share File/Folder ke Service Account

**PENTING:** File di Google Drive harus di-share ke email service account!

1. Buka file/folder di Google Drive
2. Click "Share" / "Bagikan"
3. Masukkan email service account (dari file JSON): `xxxx@your-project.iam.gserviceaccount.com`
4. Set permission: **Viewer** (read-only)
5. Uncheck "Notify people" (opsional)

### 4. Setup Environment Variables

Copy `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Edit `.env` dan isi:

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-sa@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_DRIVE_SCOPE=https://www.googleapis.com/auth/drive.readonly
ALLOWED_ORIGINS=http://localhost:5173
PORT=4000
```

**Cara dapat credentials dari JSON:**
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` = field `client_email`
- `GOOGLE_PRIVATE_KEY` = field `private_key` (copy paste langsung dengan `\n`)

### 5. Install Dependencies

```bash
bun install
```

### 6. Run Server

```bash
bun run index.ts
```

## 📡 API Endpoints

### Health Check
```http
GET /health
```

### Validate Service Account
```http
GET /api/files/whoami
```

### Get File Metadata
```http
GET /api/files/:fileId
```

### Download File
```http
GET /api/download/:fileId
GET /api/download/:fileId?inline=true
```

## 🧪 Testing

### 1. Test Health
```bash
curl http://localhost:4000/health
```

### 2. Test Service Account
```bash
curl http://localhost:4000/api/files/whoami
```

### 3. Test Get Metadata
```bash
curl http://localhost:4000/api/files/YOUR_FILE_ID
```

### 4. Test Download
```bash
curl -OJ http://localhost:4000/api/download/YOUR_FILE_ID
```

## 📁 File ID dari Google Drive

Cara dapat File ID:
1. Buka file di Google Drive
2. URL-nya seperti: `https://drive.google.com/file/d/1Abc123.../view`
3. File ID = `1Abc123...` (part setelah `/d/`)

## 🔒 Security Notes

- ✅ File ID divalidasi dengan regex
- ✅ Filename disanitasi (hapus karakter berbahaya)
- ✅ Private key tidak pernah di-expose di API
- ✅ Token di-cache untuk hemat request

## 📚 Tech Stack

- **Runtime:** Bun v1.2.22+
- **Framework:** Hono v4.11.5
- **APIs:** Google Drive API v3
- **Auth:** Service Account (JWT → OAuth2)

---

**Dibuat oleh orang ganteng using Bun + Hono**
