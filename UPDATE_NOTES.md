# Update Notes — Website Customise + Settings API

## What changed

### 1. Website Customise Panel
- Dashboard (`public/index.html`) me **BOT CUSTOMISE SETTINGS** panel add hua.
- Flow:
  1. WhatsApp number (country code ke sath) enter karo
  2. Customise panel open karke bot name, owner name, owner number, images, welcome/goodbye, footer, button menu, antilink set karo
  3. **SAVE SETTINGS** dabao (per-number `settings.json` me save)
  4. **GENERATE PAIR CODE** — settings usi number par apply ho jati hain
- Baad me wapas website pe aake number daalo → **LOAD** → change → **SAVE** se update ho jata hai.

### 2. Settings API (API ki tarah use)
| Method | Endpoint | Body / Params |
|--------|----------|----------------|
| GET | `/api/settings/:phone` | — |
| GET | `/api/settings-defaults` | — |
| POST | `/api/settings` | `{ "number": "92300...", "settings": { ... } }` |
| PUT | `/api/settings/:phone` | `{ "bot_name": "...", ... }` |
| POST | `/api/pair` | ab optional `settings` object bhi accept karta hai |

Allowed setting keys:
`bot_name`, `owner_name`, `owner_number`, `menu_image`, `connect_image`, `button_menu`, `welcome_msg`, `goodbye_msg`, `menu_footer`, `antilink`, `antibot`, `onlyadmin`, `autoread`, `autotyping`, `mode`

### 3. Per-number branding
- Bot name, owner name, owner number ab **har connected number** ke liye alag.
- `.menu`, `.cmenu`, `.alive`, `.botinfo`, `.owner`, connect message — sab settings se naam lete hain.
- Owner check: session phone + custom `owner_number` + global `config.OWNER_NUMBER`.

### 4. WhatsApp `.set` command
Naye options:
- `.set ownername <name>`
- `.set ownernumber <92300...>`

Website + WhatsApp dono se same data (`sessions/<phone>/settings.json`) update hota hai.

### 5. Storage
- Ab bhi Local file + optional GitHub backup (Mongo required nahi).
- Settings path: `sessions/<phone>/settings.json`

## Deploy tip
1. ZIP extract / replace files
2. `npm install` (agar pehli baar)
3. `.env` me apna OWNER_NUMBER aur optional GITHUB_TOKEN set karo
4. `npm start` ya PM2
5. Browser: `http://SERVER:PORT/` → customise → pair

---

## GitHub credentials (this build)

- `GITHUB_TOKEN` must be supplied through `.env` (optional)
- `GITHUB_USERNAME`: `ammarrai-pro`
- `GITHUB_REPO`: `ammarrai-pro/Rai-Ammar-Bot`
- MongoDB fully removed (docs, `.env.example`, workflow). Storage = **Local + GitHub only**.
