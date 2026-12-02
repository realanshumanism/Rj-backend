# RJ Anshuman Portfolio — Backend Service

Express.js REST API powering the official portfolio and studio management portal for **RJ Anshuman (92.7 BIG FM Udaipur)**.

---

## Key Capabilities

- **MongoDB Persistence:** Powered exclusively by **MongoDB** & **Mongoose** (MongoDB Atlas or local MongoDB), automatically seeding initial portfolio collections and the configured admin account if empty on startup.
- **JWT + bcrypt Admin Authentication:** Access & Refresh token architecture (`jsonwebtoken` + `bcryptjs` with work factor 12), HTTP-only refresh cookie, and login rate limiting (`express-rate-limit`).
- **Mongoose Schemas:** Validated models for `Admin`, `Booking`, `BlogPost`, `AudioTrack`, `GalleryItem`, `VideoItem`, `WorkItem`, and `Achievement`.
- **Cloudinary Media Pipeline:** Multer memory storage streaming to Cloudinary, with a mock preview fallback when Cloudinary credentials are not set.
- **Security Hardening:** Helmet security headers, strict CORS origin allowlist via `CLIENT_URL`, input validation, regex escaping on search queries, and whitelisted field updates.

---

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and set your own strong secrets and credentials:

```bash
cp .env.example .env
```

Generate strong secrets for `JWT_SECRET` and `REFRESH_TOKEN_SECRET` (for example with Node):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Configure `DEFAULT_ADMIN_USERNAME`, `DEFAULT_ADMIN_EMAIL`, and `DEFAULT_ADMIN_PASSWORD` in `.env` (never commit `.env`).

### 3. Run Backend Server

```bash
# Production start
npm start

# Development with nodemon
npm run dev
```

The API runs at `http://localhost:5000/api/v1`.

### 4. Seed Admin Account (MongoDB Production Mode)

Once `MONGODB_URI` and admin credentials are set in `.env`:

```bash
npm run seed:admin
```

---

## API Overview (`/api/v1`)

| Resource | Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **System** | `GET` | `/health` | Public | Health check, DB mode & media storage status |
| **Auth** | `POST` | `/auth/login` | Public (Rate-limited) | Admin authentication & token issuance |
| | `POST` | `/auth/forgot-password` | Public (Rate-limited) | Send 6-digit OTP to admin Gmail |
| | `POST` | `/auth/reset-password` | Public (Rate-limited) | Verify OTP & update admin password |
| | `POST` | `/auth/refresh` | Public | Issue fresh access token |
| | `POST` | `/auth/logout` | Public | Clear refresh cookie |
| | `GET` | `/auth/me` | Protected | Authenticated admin profile |
| **Dashboard** | `GET` | `/dashboard/stats` | Protected | Aggregated counts & recent bookings |
| **Bookings** | `POST` | `/bookings` | Public (Rate-limited) | Submit event booking inquiry |
| | `GET` | `/bookings` | Protected | List bookings with optional filters |
| | `GET` | `/bookings/:id` | Protected | Single booking details |
| | `PATCH` | `/bookings/:id/status` | Protected | Update booking status & notes |
| | `DELETE` | `/bookings/:id` | Protected | Delete booking inquiry |
| **Blogs** | `GET` | `/blogs` | Public | Published blogs (`category`, `search`) |
| | `GET` | `/blogs/:slug` | Public | Single blog post |
| | `GET` | `/blogs/admin/all` | Protected | All blogs including drafts |
| | `POST` | `/blogs` | Protected | Create blog post |
| | `PUT` | `/blogs/:id` | Protected | Update blog post |
| | `DELETE` | `/blogs/:id` | Protected | Delete blog post |
| **Audio** | `GET` | `/audio` | Public | Active audio tracks |
| | `POST` | `/audio` | Protected | Add audio track |
| | `PUT` | `/audio/:id` | Protected | Update audio track |
| | `DELETE` | `/audio/:id` | Protected | Delete audio track |
| **Gallery** | `GET` | `/gallery` | Public | Gallery items |
| | `POST` | `/gallery` | Protected | Add gallery photo |
| | `PUT` | `/gallery/:id` | Protected | Update gallery photo |
| | `DELETE` | `/gallery/:id` | Protected | Delete gallery photo |
| **Videos** | `GET` | `/videos` | Public | Video reels |
| | `POST` | `/videos` | Protected | Add video item |
| | `PUT` | `/videos/:id` | Protected | Update video item |
| | `DELETE` | `/videos/:id` | Protected | Delete video item |
| **Work** | `GET` | `/work` | Public | Portfolio work items |
| | `POST` | `/work` | Protected | Add work item |
| | `PUT` | `/work/:id` | Protected | Update work item |
| | `DELETE` | `/work/:id` | Protected | Delete work item |
| **Milestones** | `GET` | `/achievements` | Public | Career milestones & awards |
| | `POST` | `/achievements` | Protected | Add milestone |
| | `PUT` | `/achievements/:id` | Protected | Update milestone |
| | `DELETE` | `/achievements/:id` | Protected | Delete milestone |
