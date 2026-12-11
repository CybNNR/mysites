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
Internet ──► Cloudflare ──► cloudflared (outbound tunnel) ──► web (nginx, serves the built React site)
```

Everything runs from the root `docker-compose.yml`. No ports are open to the internet or the LAN:
the tunnel connects *out* to Cloudflare, and Cloudflare sends `thatdave.net` to `http://web:80`.

Blog backend (WIP, off by default): `api-web` (Express, run on the host, :3000) ──► `db` (Postgres, 127.0.0.1:5432).

## Repo layout

```
.
├── docker-compose.yml          # web + cloudflared (+ db under the "blog" profile)
├── .env.example                # TUNNEL_TOKEN + POSTGRES_* → copy to .env
└── mi-web/
    ├── mi-web-react/           # the website (React + TypeScript + Vite)
    │   ├── Dockerfile          # build with Node, serve with nginx
    │   └── nginx.conf          # React Router fallback to index.html
    └── api-web/                # Express API for the blog (WIP, not in compose yet)
        └── .env.example        # DB connection settings
```

## Setup on the server

Requirements: Docker + Docker Compose. Node is **not** needed on the server (the build happens inside Docker).

```sh
git clone https://github.com/CybNNR/mysites.git && cd mysites
cp .env.example .env        # paste the tunnel token (and a long random DB password)
docker compose up -d --build
```

Check it:

```sh
curl -I http://127.0.0.1:8081          # the site, from the server itself
docker compose logs cloudflared        # look for "Registered tunnel connection"
```

**Cloudflare (once):** Zero Trust → Networks → Tunnels → this tunnel → Public hostnames:
`thatdave.net` → `HTTP` → `web:80` (and the same for `www.thatdave.net`).

**Deploy a change:** `git pull && docker compose up -d --build`

**Blog database (optional):** `docker compose --profile blog up -d`

## Development (on my Mac)

```sh
cd mi-web/mi-web-react
npm install
npm run dev        # http://localhost:5173
```

## Secrets — rules

- Real values live **only** in `.env` on the server. `.env` is in `.gitignore`.
- Only `.env.example` files (with placeholders) are committed.
- Never commit: SSH keys, `*.pem`, `keys.json`, databases, logs.
- Before every commit: `git status` and look at what's staged.

## TODO

- [ ] **Blog backend:** store posts in Postgres (`api-web` → `GET /posts`, `POST /posts`)
- [ ] **Real admin login on the server** (`jsonwebtoken` is already a dependency): password hash in `.env`/DB, API returns a token, frontend never contains the password
- [x] Drop Nginx Proxy Manager: cloudflared goes straight to the site container
- [ ] Close router port-forwards for 80/443 (not needed with the tunnel)
- [ ] Add `api-web` to `docker-compose.yml` once it works
- [ ] Replace `mi-web-react/README.md` (still the Vite template text)
- [ ] Pin Docker image versions instead of `:latest`
