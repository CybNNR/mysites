# mysites — thatdave.net

My personal website, self-hosted on a Lenovo ThinkCentre M710q (Ubuntu) and published
through a Cloudflare Tunnel. Classic-Mac style UI built with React + [system.css](https://github.com/sakofchit/system.css).

> v1.1 — clean restart of the old `mis-sitios` repo (secrets removed, config moved to `.env` files).

## What's in it

| Page | Route | Status |
|---|---|---|
| Landing | `/` | active |
| Curriculum / CV | `/CV` | active |
| Blog (`Blog.exe`) | `/blog` | Posts are hard-coded, admin login disabled (see TODO) |

## How it fits together

```
Internet ──► Cloudflare ──► cloudflared (tunnel) ──► Nginx Proxy Manager ──► mi-web (nginx:alpine, :8080)
                                                                               └─ serves mi-web-react/dist

Blog backend (WIP):   api-web (Express, :3000) ──► Postgres (db_blog, 127.0.0.1:5432)
```

## Repo layout

```
.
├── docker-compose.yml          # Nginx Proxy Manager + cloudflared tunnel
├── .env.example                # TUNNEL_TOKEN
└── mi-web/
    ├── docker-compose.yml      # nginx container serving the built site
    ├── mi-web-react/           # the website (React + TypeScript + Vite)
    ├── api-web/                # Express API for the blog (WIP)
    │   └── .env.example        # DB connection settings
    └── backend_blog/           # Postgres for the blog
        ├── docker-compose.yml
        └── .env.example        # POSTGRES_USER / PASSWORD / DB
```

## Setup on the server

Requirements: Docker + Docker Compose, Node.js (LTS) + npm.

```sh
# 0. Shared Docker network (once)
docker network create proxy-network

# 1. Secrets: copy every .env.example to .env and fill it in
cp .env.example .env
cp mi-web/backend_blog/.env.example mi-web/backend_blog/.env
cp mi-web/api-web/.env.example mi-web/api-web/.env
#    → use a NEW tunnel token and a NEW long random DB password

# 2. Proxy + tunnel
docker compose up -d

# 3. Build the site and serve it
cd mi-web/mi-web-react && npm install && npm run build && cd ..
docker compose up -d

# 4. (Blog backend, optional / WIP)
cd backend_blog && docker compose up -d && cd ..
cd api-web && npm install && node index.js
```

Nginx Proxy Manager admin UI: `http://<server-ip>:81` → proxy host `thatdave.net` → `172.17.0.1:8080`.

## Development (on my Mac)

```sh
cd mi-web/mi-web-react
npm install
npm run dev        # http://localhost:5173
```

## Secrets — rules

- Real values live **only** in `.env` files on the server. `.env` is in `.gitignore`.
- Only `.env.example` files (with placeholders) are committed.
- Never commit: SSH keys, `*.pem`, `keys.json`, Nginx Proxy Manager `data/` or `letsencrypt/`, databases, logs.
- Before every commit: `git status` and look at what's staged.

## TODO

- [ ] **Blog backend:** store posts in Postgres (`api-web` → `GET /posts`, `POST /posts`)
- [ ] **Real admin login on the server** (`jsonwebtoken` is already a dependency): password hash in `.env`/DB, API returns a token, frontend never contains the password
- [ ] Restrict Nginx Proxy Manager admin port `81` to my LAN / Tailscale only
- [ ] Close router port-forwards for 80/443 if everything goes through the Cloudflare Tunnel
- [ ] Replace `mi-web-react/README.md` (still the Vite template text)
- [ ] Pin Docker image versions instead of `:latest`
