# Installation

## Local development

Prerequisites:

- Node.js 20 or later
- Docker with Compose
- PostgreSQL client tools

```powershell
npm ci
npm run build
npm start
```

Health check:

```powershell
curl.exe http://localhost:3000/api/v1/health
```

No real credentials or personal data should be used in local development.
