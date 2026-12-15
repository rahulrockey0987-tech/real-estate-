# Deployment Guide — Real Estate Digital Marketing Agency Platform

This application runs as a unified Node.js + Express + React (Vite) full-stack application, and can also be deployed with a split frontend (Netlify / Vercel) and backend (Render) connected to MongoDB Atlas.

## 1. Database Setup (MongoDB Atlas)
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access and whitelist your hosting server IP (or `0.0.0.0/0` for Render dynamic IPs).
3. Copy your connection string (`mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`).
4. Set `MONGODB_URI` and `MONGODB_DB_NAME=real_estate_agency` in your backend environment variables.
   - *Note*: If `MONGODB_URI` is omitted during local testing, the server automatically stores records persistently in `./data/agency-db.json`.

## 2. Environment Variables (Backend)
Configure these server-side environment variables (never expose them in frontend code):
- `NODE_ENV=production`
- `PORT=3000` (or the port injected by Render)
- `APP_URL=https://your-agency-domain.com`
- `MONGODB_URI=<your-mongodb-atlas-uri>`
- `MONGODB_DB_NAME=real_estate_agency`
- `ADMIN_EMAIL=admin@your-agency-domain.com`
- `ADMIN_PASSWORD=<strong-unique-password>`
- `SESSION_SECRET=<32+ character random hex string>`
- `NOTIFY_WEBHOOK_URL=<optional https webhook for Slack/CRM lead alerts>`

## 3. Unified Hosting on Render (Recommended)
1. Push this repository to GitHub.
2. In Render, create a new **Web Service** linked to your repository.
3. Set Build Command: `npm install && npm run build`
4. Set Start Command: `npx tsx server.ts` (or `node server.ts` on Node 22.6+ with TypeScript stripping).
5. Add the environment variables listed in Section 2.

## 4. Split Hosting (Vercel / Netlify Frontend + Render Backend)
1. Deploy the Express server on Render as above.
2. In Vercel or Netlify, build the React frontend with `npm run build` and publish the `dist/` directory.
3. Configure rewrite rules (`vercel.json` or `netlify.toml`) so `/api/*`, `/sitemap.xml`, and `/robots.txt` proxy cleanly to your Render backend URL, and all other paths rewrite to `/index.html` for SPA routing.

## 5. First-Run Administrator Access
- If `ADMIN_PASSWORD` is configured in your environment variables, sign in at `/admin` using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- If `ADMIN_PASSWORD` is unset, navigate to `/admin` to claim the initial Super Admin account through the one-time setup form (which locks permanently once claimed).
- From the Admin Dashboard, update the **Brand Name**, **Phone Number**, **WhatsApp Number**, **Services**, **Packages**, and **Portfolio** at any time.
