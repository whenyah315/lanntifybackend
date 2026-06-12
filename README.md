# Lanntify Backend

Small Express API in front of MongoDB for the global "Popular Right Now" feature.

## Endpoints

- `GET /` — health check
- `GET /api/popular?limit=20` — top played songs, sorted by `playCount` desc
- `POST /api/played` — body `{ "title": "...", "artist": "...", "coverUrl": "..." }`; upserts and increments `playCount`

## Run locally

```bash
cd server
npm install
# create a .env file based on .env.example
MONGODB_URI="mongodb://user:pass@host:port" npm start
```

## Deploy to Railway

1. Push this repo to GitHub.
2. In Railway: **New Project → Deploy from GitHub repo**, pick this repo.
3. Set **Root Directory** to `server`.
4. Add a variable `MONGODB_URI` with your MongoDB connection string. **Do not** hardcode it in code.
   (Optional: `DB_NAME`, defaults to `lanntify`.)
5. Railway provides `PORT` automatically. Start command is `npm start`.
6. After deploy, copy the public URL (e.g. `https://lanntify-backend.up.railway.app`) and put it in the Android app's
   `DependencyContainer.BACKEND_BASE_URL` (must end with `/`).

> Security: the MongoDB credentials live only in Railway variables, never in the APK or this repo.
