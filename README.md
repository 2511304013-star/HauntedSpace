# Haunted Space

> *"Enter if you dare."*

**Haunted Space** is a full-stack horror movie streaming web application built with React, Tailwind CSS, Node.js, Express, and MongoDB. Designed around a dark, cinematic **"haunted cosmos"** aesthetic (`#0A0A0F` void backdrop, purple-black nebulae, film grain, blood-red `#B3122D` CTAs, and ghostly cyan `#9FE8E0` highlights), it pairs TMDB horror catalog discovery and YouTube trailers with full-length public-domain horror streaming from the Internet Archive.

---

## Screenshots

| Home & Hero Spotlight | Movie Details & Fear Meter | Custom Dark Video Player |
| --- | --- | --- |
| _Add screenshot: `docs/screenshots/home.png`_ | _Add screenshot: `docs/screenshots/details.png`_ | _Add screenshot: `docs/screenshots/player.png`_ |

*(Once running locally, capture screenshots of `http://localhost:5173`, `http://localhost:5173/movie/...`, and `http://localhost:5173/watch/...` into `docs/screenshots/`.)*

---

## Features

- **Haunted Cosmos UI**: Drifting purple-crimson fog, star-dust backdrop, subtle cinema film grain, `Metal Mania` / `Creepster` gothic headings, `Inter` body typography, 12px rounded cards, skeletons, and toast notifications.
- **Home Experience**:
  - Scroll-reactive transparent navbar (`Home`, `Movies`, `Genres` dropdown, `New Releases`, `My List`, search bar, and profile menu)
  - Featured Hero banner with rating, runtime, jump-scare warning badge, Fear Meter, **Watch Now**, **Add to My List**, and **Play Trailer** modal
  - 8 Horror Sub-Genre chips (`Supernatural`, `Slasher`, `Psychological`, `Zombie`, `Paranormal`, `Found Footage`, `Gothic`, `Creature Feature`)
  - Horizontal carousels: **Trending Nightmares**, **Continue Watching** (with progress bars), **New Releases**, **Top Rated**, **Classic Horror**, **Hidden Gems**
  - **Scariest Pick of the Week** spotlight with a 1–5 skull Fear Meter
- **Custom HTML5 `<video>` Player**:
  - Play/pause, seek bar, volume & mute, fullscreen, playback speed (`0.5x`–`2x`), WebVTT subtitles toggle (`CC`), and quality selector
  - Automatically saves watch progress to MongoDB every **10 seconds** (`POST /api/history`) and resumes playback from your last position
  - **Next Movie** suggestion overlay & card
- **TMDB Horror Proxy with Caching**:
  - Server-side TMDB proxy (horror genre ID `27`) with in-memory TTL cache so `TMDB_API_KEY` is never exposed to the browser
  - Seamless fallback to the seeded Public-Domain Horror Vault if `TMDB_API_KEY` is not yet configured
- **Browse & Live Debounced Search**:
  - Filter by genre, release year, minimum rating, and language, plus sort options and pagination
  - Live search bar with 350ms debounce
- **Authentication, Reviews, My List & Admin Vault**:
  - JWT stored in `httpOnly` cookies + `bcryptjs` password hashing
  - User reviews with star rating, skull scare score, and owner-only deletion
  - Role-based Admin Vault UI inside Profile for adding/deleting custom or public-domain films
  - Spooky themed `404` page

---

## Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, React Router v6, Axios, Framer Motion, Lucide React
- **Backend**: Node.js, Express, Helmet, CORS, Express Rate Limit, Morgan, Zod, Cookie-Parser
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (`httpOnly` cookie) + `bcryptjs`
- **External APIs & Media**: TMDB API (genre `27`), YouTube Embed (trailers), Internet Archive (public-domain MP4 streams)

---

## Folder Structure

```text
hauntedSpace/
├── client/
│   ├── src/
│   │   ├── components/     # Navbar, Footer, MovieCard, CarouselRow, FearMeter, TrailerModal, etc.
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── hooks/          # useDebounce
│   │   ├── pages/          # Home, MovieDetails, Watch, Browse, Search, Login, Register, MyList, Profile, 404
│   │   ├── services/       # Axios client & API modules
│   │   └── utils/          # Genres, languages, duration formatters
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/         # env.js, db.js
│   │   ├── controllers/    # auth, movie, myList, history, review
│   │   ├── middleware/     # auth, validate (Zod), rateLimiter, errorHandler
│   │   ├── models/         # User, Movie, Review, WatchHistory, MyList
│   │   ├── routes/         # Express REST routers (/api/*)
│   │   ├── seed/           # seedData.js, seed.js
│   │   ├── services/       # tmdbService.js (cached TMDB proxy)
│   │   ├── utils/          # AppError, asyncHandler, cache, jwt, movieNormalizer
│   │   ├── app.js
│   │   └── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json            # Root scripts using concurrently
└── README.md
```

---

## Prerequisites

- **Node.js** `v18+` (LTS `v20+` recommended) & **npm** `v9+`
- **MongoDB** (local MongoDB Community Server `v6+` or a free **MongoDB Atlas** cluster)
- **TMDB API Key** (optional for local vault testing, recommended for the full live horror catalog)

---

## Step-by-Step Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url> haunted-space
   cd haunted-space
   ```

2. **Install all dependencies** (root, server, and client)
   ```bash
   npm run install:all
   ```

3. **Configure `.env`**
   Copy `.env.example` to `.env` (if not already present) and update the values:
   ```bash
   cp .env.example .env
   ```
   Update at minimum:
   - `MONGO_URI` (e.g. `mongodb://127.0.0.1:27017/haunted-space` or your Atlas connection string)
   - `JWT_SECRET` (a long, random secret string)
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` (used by the seed script)
   - `TMDB_API_KEY` (see step 4)

4. **Get a TMDB API Key**
   - Create a free account at [themoviedb.org](https://www.themoviedb.org/).
   - Go to **Settings -> API** and request a Developer API Key (v3 auth).
   - Paste the v3 API key into `TMDB_API_KEY=` in `.env`.
   - *Note*: The app still works without a TMDB key by serving the 16 seeded public-domain/vault horror films from MongoDB.

5. **Run MongoDB**
   - **Local**: Start your local MongoDB service (`mongod` or Windows `MongoDB Server` service).
   - **Atlas**: Ensure your IP is allowlisted and paste your `mongodb+srv://...` URI into `MONGO_URI`.

6. **Seed the Database**
   Loads 16 public-domain/vault horror movies, sample reviews, and the admin user:
   ```bash
   npm run seed
   ```

7. **Start Both Development Servers**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`

---

## API Endpoints (`/api` prefix)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register user & set `httpOnly` JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set `httpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear auth cookie |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated user |
| `PUT` | `/api/auth/me` | Protected | Update profile (`name`, `avatar`, `bio`) |
| `GET` | `/api/movies/home` | Public | Hero, Scariest Pick & Home carousels |
| `GET` | `/api/movies` | Public | Browse movies (`genre`, `year`, `rating`, `language`, `sort`, `page`) |
| `GET` | `/api/movies/trending` | Public | Trending horror movies |
| `GET` | `/api/movies/top-rated` | Public | Top rated horror movies |
| `GET` | `/api/movies/new` | Public | New horror releases |
| `GET` | `/api/movies/search?q=` | Public | Search horror catalog |
| `GET` | `/api/movies/:id` | Public | Movie details, cast, trailer & similar movies |
| `GET` | `/api/movies/:id/subtitles.vtt` | Public | WebVTT caption track for player |
| `POST` | `/api/movies` | Admin | Create custom or public-domain movie |
| `PUT` | `/api/movies/:id` | Admin | Update movie |
| `DELETE` | `/api/movies/:id` | Admin | Delete movie |
| `GET` | `/api/mylist` | Protected | Fetch user's saved watchlist |
| `POST` | `/api/mylist` | Protected | Add movie to My List |
| `DELETE` | `/api/mylist/:movieId` | Protected | Remove movie from My List |
| `GET` | `/api/history` | Protected | Get user's watch history / Continue Watching |
| `GET` | `/api/history/:movieId` | Protected | Get resume position for a specific movie |
| `POST` | `/api/history` | Protected | Save/upsert watch progress (`progressSeconds`, `durationSeconds`) |
| `GET` | `/api/movies/:id/reviews` | Public | List reviews & average rating for a movie |
| `POST` | `/api/movies/:id/reviews` | Protected | Post a new review |
| `DELETE` | `/api/reviews/:id` | Owner/Admin | Delete a review |

---

## Available npm Scripts

Run from the root directory:

- `npm run install:all` — Installs dependencies for root, `server/`, and `client/`
- `npm run dev` — Runs Express backend and Vite frontend concurrently
- `npm run server` — Runs backend dev server only (`nodemon`)
- `npm run client` — Runs frontend Vite dev server only
- `npm run seed` — Seeds MongoDB with public-domain horror classics, reviews, and admin user
- `npm run build` — Builds production frontend bundle (`client/dist`)
- `npm start` — Runs backend in production mode

---

## Deployment Guide

1. **Database (MongoDB Atlas)**
   - Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
   - Create a database user, allow network access (`0.0.0.0/0` for Render or specific egress IPs), and copy the `mongodb+srv://...` URI.
   - Run `MONGO_URI="<atlas-uri>" npm run seed` once to populate initial movies and admin user.

2. **Backend (Render)**
   - Create a new **Web Service** pointing to your repo with root directory `server`.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `COOKIE_NAME=haunted_token`, `CLIENT_URL=https://your-app.vercel.app`, `TMDB_API_KEY`, `TMDB_BASE_URL`, `TMDB_IMAGE_BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

3. **Frontend (Cloudflare Pages, Vercel, or Netlify)**
   - **Option A — Deploy from Repo Root (Cloudflare Pages default)**:
     - Build Command: `npm run build`
     - Build Output Directory: `client/dist`
     - Environment Variable: `VITE_API_URL=https://your-api.onrender.com/api`
   - **Option B — Deploy with `client` as Root Directory (Vercel / Netlify / Cloudflare)**:
     - Root Directory: `client`
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Environment Variable: `VITE_API_URL=https://your-api.onrender.com/api`
   - *Note*: Ensure `CLIENT_URL` on Render matches your exact deployed frontend origin (no trailing slash) so `httpOnly` cookies (`SameSite=None; Secure`) work across domains over HTTPS.

---

## Legal & Content Policy

Haunted Space strictly avoids pirated or unauthorized streams:
- **Full-length playback** is exclusively provided for verified **public-domain** horror films hosted by the [Internet Archive](https://archive.org/) (such as *Night of the Living Dead (1968)*, *Nosferatu (1922)*, *Carnival of Souls (1962)*, *House on Haunted Hill (1959)*, and *The Cabinet of Dr. Caligari (1920)*) or admin-uploaded licensed/original content.
- **Copyrighted theatrical releases** surfaced via the TMDB API display metadata, ratings, cast, and official **YouTube trailers** only.

---

## Troubleshooting

- **Auth cookies not persisting in browser**:
  - Verify `CLIENT_URL` in `.env` matches the exact browser origin (e.g., `http://localhost:5173`) and that Axios uses `withCredentials: true`.
  - Use `localhost` consistently for both client and API during local development rather than mixing `localhost` and `127.0.0.1` for cookies.
- **MongoDB connection errors (`ECONNREFUSED`)**:
  - Make sure `mongod` is running locally on port `27017`, or switch `MONGO_URI` to a MongoDB Atlas URI.
- **TMDB images or movies missing**:
  - Check that `TMDB_API_KEY` in `.env` is your **v3 API key** (not the v4 Read Access Token). Even without a TMDB key, the seeded public-domain vault films will still load after running `npm run seed`.
- **Video won't stream**:
  - Internet Archive streams require an active internet connection. Some browser privacy extensions may block third-party media requests; allow `archive.org` if blocked.
