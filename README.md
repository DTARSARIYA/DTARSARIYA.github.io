# Darshan Tarsariya — Dynamic Portfolio CMS

A full-stack **Dynamic Portfolio CMS** with a React 19 + Vite + Tailwind CSS public portfolio and a protected single-admin dashboard powered by Node.js, Express 5, and MongoDB.

## Architecture

- **Frontend (`D:\portfolio\src`)**:
  - Public Portfolio (`/`) dynamically hydrated from `GET /api/portfolio`
  - Protected Single-Admin Dashboard (`/admin/login` and `/admin`)
  - Theme customization (colors, typography, border radius, section spacing, dark/light default, animations toggle) and section visibility/reordering
- **Backend (`D:\portfolio\server\src`)**:
  - Single-admin JWT authentication with HTTP-only cookies (`SameSite=None; Secure` in production for cross-origin support), CSRF protection, and login/contact rate limiting
  - Mongoose models: `Admin`, `Profile`, `Education`, `Project`, `Skill`, `Experience`, `ContactMessage`, `SiteSettings`
  - Public APIs (`GET /api/health`, `GET /api/portfolio`, `GET /api/projects`, `GET /api/skills`, `GET /api/experience`, `POST /api/contact`)
  - Protected Admin APIs (`GET /api/admin/dashboard`, `GET/PUT /api/admin/profile`, CRUD for `education`, `projects`, `skills`, `experience`, `messages`, `settings`, and `POST /api/admin/upload`)
  - Automatic idempotent initial admin creation (`ensureInitialAdmin`) and portfolio seeding (`seedPortfolioIfEmpty`)

---

## Local Development Setup

### 1. Backend (`D:\portfolio\server`)
1. Copy `server/.env.example` to `server/.env` and fill in your local values.
2. Start MongoDB locally, then run:
   ```bash
   cd server
   npm install
   node src/scripts/createAdmin.js
   npm run dev
   ```
   Backend runs on `http://localhost:5000`.

### 2. Frontend (`D:\portfolio`)
```bash
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:5000`.

---

## Production Deployment (Render + MongoDB Atlas + GitHub Pages)

### 1. MongoDB Atlas
1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for Render dynamic IPs).
3. Copy your `mongodb+srv://...` connection string as `MONGO_URI`.

### 2. Deploy Backend on Render
A `render.yaml` Blueprint is included at the repository root:
- **Root Directory**: `server`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

Configure these **Environment Variables** in Render (never commit secret values):
- `NODE_ENV` = `production`
- `CLIENT_URL` = `https://dtarsariya.github.io`
- `MONGO_URI` = *(your MongoDB Atlas connection string)*
- `JWT_SECRET` = *(long random secret string)*
- `JWT_EXPIRES_IN` = `1d`
- `ADMIN_NAME` = *(your admin display name)*
- `ADMIN_EMAIL` = *(your admin login email)*
- `ADMIN_PASSWORD` = *(strong admin password, min 6 chars)*

### 3. Connect GitHub Pages Frontend to Render
1. In your GitHub repository → **Settings → Secrets and variables → Actions → Variables**, create a **Variable** named:
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com` *(no trailing slash)*
2. Re-run the **Deploy Portfolio to GitHub Pages** workflow in the **Actions** tab so the live frontend builds with your Render API URL.

> [!NOTE]
> Render's free tier uses an ephemeral filesystem for `server/uploads/`. Uploaded files during runtime reset on container redeploys unless a Render Persistent Disk is attached.
