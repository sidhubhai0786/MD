# Ammar X MD — Local + GitHub Edition

WhatsApp multi-device bot with an account-protected **web pairing dashboard** and **website customise panel**.  
Sessions and bot settings are stored **locally** and optionally backed up to **GitHub**.  
**MongoDB is not used.**

## Features

- Email/password signup and login with scrypt password hashing and HttpOnly session cookies
- Account-scoped WhatsApp number ownership and private dashboards
- Web pair code dashboard (`public/index.html`)
- **Customise before pair**: bot name, owner name, owner number, images, welcome/goodbye, etc.
- Per-number settings (`sessions/<phone>/settings.json`)
- Settings API: `GET/POST /api/settings`
- Supported settings (branding, images, messages, menu style and mode) are read by the running bot dynamically; no re-pair is required after saving
- Local auth storage + smart GitHub backup / restore
- Multi-session (many numbers on one process)

## Requirements

- Node.js 18+
- Optional GitHub personal access token (repo scope) for session backup
- Host that allows outbound WhatsApp connections

## Setup

1. Extract the ZIP and open the folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Optionally configure GitHub backup in `.env`. `GITHUB_TOKEN` is blank by default; never commit a real token.
4. Start:
   ```bash
   npm start
   ```
5. Open `http://YOUR_SERVER_IP:20032/`  
   - Enter number → **Customise** → Save → **Generate pair code**

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `20032` | Web dashboard port |
| `HOST_IP` | `127.0.0.1` | Address shown in startup log |
| `COOKIE_SECURE` | `false` | Set `true` when served over HTTPS |
| `GITHUB_TOKEN` | empty | Optional GitHub PAT for session backup |
| `GITHUB_USERNAME` | `ammarrai-pro` | GitHub user |
| `GITHUB_REPO` | `ammarrai-pro/Rai-Ammar-Bot` | `owner/repo` |
| `GITHUB_BRANCH` | `main` | Branch for backups |
| `LOG_LEVEL` | `silent` | Baileys logger level |

## Storage layout

```
sessions/
  <phone>/
    creds.json          # WhatsApp auth
    settings.json       # bot_name, owner_name, images, …
  sessions.json         # index of numbers
```

GitHub mirror (same structure under the repo) is updated periodically when a session saves credentials.

## Dashboard / API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Pair + Customise UI |
| POST | `/api/pair` | `{ "number": "92300...", "settings": { ... } }` |
| GET | `/api/status/:phone` | Pairing status |
| GET | `/api/settings/:phone` | Load customise settings |
| POST | `/api/settings` | Save settings for a number |
| PUT | `/api/settings/:phone` | Update settings |
| GET | `/api/settings-defaults` | Default form values |
| GET | `/api/sessions` | Registered sessions |
| GET | `/api/commands` | Loaded commands |
| GET | `/api/health` | Uptime check |

## Customise (WhatsApp commands)

```
.set name My Bot
.set ownername Ammar Dev
.set ownernumber 923001234567
.set image https://...
.set welcome Welcome @user
.set help
```

Same keys work from the website panel and the Settings API.

## Accounts and security

- Users create accounts with an email and password (minimum 8 characters). Account records and session tokens are stored in `private-data/accounts.json`; keep this folder private and back it up securely.
- Each WhatsApp number is assigned to one account. API access is authenticated and checks number ownership.
- Existing sessions from older builds are treated as legacy/unassigned and cannot be claimed from the public dashboard. To migrate one, stop the server, find the verified account `id` in `private-data/accounts.json`, add its phone to `phoneOwners` (for example `"923001234567": "ACCOUNT_UUID"`), then restart.
- Use HTTPS in production and set `COOKIE_SECURE=true` behind a correctly configured TLS proxy. Restrict server filesystem access.
- The first account is not an administrator; signup is open. Put the dashboard behind an additional access gate/invite system if it will be exposed publicly.

## Important

- Do **not** delete `sessions/` if you want linked WhatsApp accounts to stay logged in.
- WhatsApp logout/revocation clears that phone’s local auth; pair again.
- Use PM2 / Docker restart policy so the process comes back after a host reboot; GitHub restore runs on startup.
- Keep `GITHUB_TOKEN` private. Prefer env vars on production hosts.

## License / credit

Bot branding defaults: Ammar X MD / Ammar Dev. Change via Customise.
