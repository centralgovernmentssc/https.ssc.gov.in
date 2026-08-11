# SSC Information Portal

SSC Information Portal. This project is not affiliated with or operated by the official SSC website.

## Render
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Health check: `/health`

Set environment variables in Render:
- `ADMIN_USER` = choose your own username
- `ADMIN_PASS` = choose a strong password

Important: Render's free web-service filesystem is ephemeral. Uploaded PDFs stored locally may be lost after a restart/redeploy. Use external object storage or a database-backed storage service if persistent uploads are required.
