# Deploying Eventify

## 1. Before the first deploy
- **Back up the production database.** On startup the backend runs `initDb()`, which adds new columns to `users` (`twofa_secret`, `twofa_enabled`, `terms_accepted_at`, `privacy_accepted_at`). These changes are additive (`ADD COLUMN IF NOT EXISTS`) and don't remove data.
- Fill in the legal details in the frontend environment (see `frontend/.env.example`), or accept that the Privacy, Terms and Cookie pages will still show placeholders and a draft warning. Have a lawyer review the text.

## 2. Backend (API)
Environment variables:
| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string |
| `JWT_SECRET` | yes in production | At least 16 random characters. The server exits at startup if it is missing and `NODE_ENV=production`. |
| `NODE_ENV` | yes | Set to `production` |
| `PORT` | no | Hosting platforms usually set this |
| `GOOGLE_CLIENT_ID` | for Google sign-in | Must match the frontend client ID |

Build and start:
```bash
cd backend
npm install
npm run build
npm start
```

## 3. Frontend (website)
Set these at build time (they are compiled into the bundle, so changing them needs a rebuild):

| Variable | Example |
| --- | --- |
| `VITE_API_URL` | `https://api.your-domain.com` |
| `VITE_GOOGLE_CLIENT_ID` | your Google OAuth client ID |
| `VITE_LEGAL_*` | see `frontend/.env.example` |

```bash
cd frontend
npm install
npm run build   # output in frontend/dist
```

Serve `frontend/dist` as a static site. Route all paths to `index.html` so deep links such as `/event-details/1` work.

## 4. Google sign-in
Add the deployed frontend origin to the authorised JavaScript origins of the Google OAuth client.

## 5. After deploying
- `GET <API_URL>/api/health` returns `"database":"connected"`.
- Sign up with the Terms box ticked, then open `/account/security` and set up 2FA.
- Log out and back in. You should be asked for the authenticator code.
