# Deploying to a cheap VM

This runs the whole demo — **API + web** — in Docker on a single small VM
(~$5/mo: Hetzner CX22, a DigitalOcean droplet, etc.). SQLite + uploaded files
persist in a Docker volume. The mobile app points at the same API URL.

```
             ┌─────────────── one VM ───────────────┐
 phone ──────┤  caddy :443 ──┬── web  :3000          │
 browser ────┘   (optional)  └── api  :4000 ── /data │  ← volume (SQLite + files)
             └───────────────────────────────────────┘
```

## 1. Provision a VM

Any provider. Ubuntu 22.04/24.04, **2 GB RAM minimum** (Tesseract OCR needs headroom).
Point an SSH key at it and log in.

## 2. Install Docker

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER && newgrp docker   # run docker without sudo
```

## 3. Get the code + configure

```bash
git clone <your-repo-url> accounting && cd accounting
cp .env.example .env
nano .env        # set OPENAI_API_KEY, a strong JWT_SECRET, and PUBLIC_API_URL
```

## 4a. Quick path — HTTP by IP (no domain)

Set in `.env`: `PUBLIC_API_URL=http://<your-vm-ip>:4000`

```bash
docker compose up -d --build
```

Open the firewall for 3000 and 4000 (provider firewall or `ufw allow 3000,4000/tcp`).
- Web: `http://<vm-ip>:3000`  ·  API: `http://<vm-ip>:4000`
- Log in with the demo account. Good enough for a private demo.

## 4b. Proper path — HTTPS on a domain (recommended for the video)

1. DNS: add an **A record** for `demo.example.com` → your VM's IP.
2. In `.env`: `DOMAIN=demo.example.com` and `PUBLIC_API_URL=https://demo.example.com`
   (one origin — Caddy routes `/api/*` to the backend, everything else to the web app).
3. Open ports **80 and 443** on the firewall.

```bash
docker compose --profile tls up -d --build
```

Caddy fetches a Let's Encrypt cert automatically. Visit `https://demo.example.com`.

## Everyday ops

```bash
docker compose logs -f api        # tail logs
docker compose up -d --build      # deploy after a git pull
docker compose down               # stop (data volume is kept)
```

**Backup** (all state is one volume):
```bash
docker run --rm -v accounting_api-data:/data -v $PWD:/backup alpine \
  tar czf /backup/accounting-backup.tgz -C /data .
```

> Changed `PUBLIC_API_URL`? Rebuild the web image — it's baked in at build time:
> `docker compose up -d --build web`.

## Point the mobile app at the deployed API

In `apps/mobile/.env`:
```
EXPO_PUBLIC_API_URL=https://demo.example.com   # or http://<vm-ip>:4000
```
Then `npm run dev:mobile` (Expo Go), or build an installable app with EAS.

## Cost recap

- VM: **~$5/mo** (2 vCPU / 4 GB is comfortable).
- Web could instead go to **Vercel free** — then the VM only runs the API.
- OpenAI: pennies at demo volume.
- Domain: optional, ~$10–15/yr.

## Notes

- **SQLite is fine here** because everything runs on one box with a persistent
  volume. If you later move the API to scale-to-zero serverless (Cloud Run), do the
  Postgres + object-storage swap first (see the API's `src/db.js` — the one seam).
- The API image builds `better-sqlite3` from source in a builder stage, so no
  prebuilt-binary surprises on the VM.
