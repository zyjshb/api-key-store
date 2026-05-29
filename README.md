# API Key Store

A full-stack API key marketplace — browse, purchase, and manage API keys with subscription or pay-as-you-go billing. Built with **React + Vite + Express + SQLite**.

## Features

### Storefront
- Browse API products (OpenAI, Claude, Gemini, etc.)
- Subscription & pay-as-you-go billing modes
- Shopping cart & checkout with balance payment
- User dashboard with API keys, usage stats, transaction history
- Card key redemption for offline top-up

### Admin Panel (`/admin`)
- **Dashboard** — revenue, QPS, token consumption, model distribution
- **Channel & Routing** — multi-upstream configuration with weighted model routing
- **Pricing Rules** — per-token pricing with rate multipliers
- **Product Management** — CRUD for store products
- **User & Key Management** — quotas, API key generation, search
- **Order Management** — status filtering, refunds
- **Card Key System** — batch generation, QR codes, redemption tracking
- **Call Logs** — request logs with error tracing
- **Rate Limiting** — configurable rate limit rules
- **Recharge Review** — manual payment verification with unique codes
- **Site Settings** — global config, payment QR uploads

### API Proxy
- OpenAI-compatible `/v1/chat/completions` endpoint
- Anthropic-compatible `/v1/messages` endpoint
- API key authentication — keys work like real API keys
- Per-token billing with automatic balance deduction
- Request logging with latency, tokens, cost tracking

## Quick Start

```bash
# Install dependencies
npm install

# Terminal 1 — start backend (port 3001)
npm run server

# Terminal 2 — start frontend dev server (port 5173)
npm run dev
```

Open `http://localhost:5173` for the store, `http://localhost:5173/admin/login` for the admin panel.

**Default admin:** `admin@api.com` / `admin`

## Production

```bash
npm run build    # build frontend
npm start        # start production server (port 3001)
```

The production server serves both the API and the built frontend on port 3001.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `JWT_SECRET` | `apikey-shop-secret-2024` | JWT signing key |

## Tech Stack

- **Frontend:** React 18, React Router 6, GSAP, Recharts, Lucide Icons
- **Backend:** Express 5, better-sqlite3, JWT, bcryptjs
- **Build:** Vite 5

## License

MIT
