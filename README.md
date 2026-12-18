# Arcade 20 — Mini Games Universe

A browser-based arcade featuring 20 mini-games in one place, powered by Cloudflare Workers.

## Live Demo

[Play Arcade 20](https://arcade-20-mini-game-universe.arcade-20-mini-games.workers.dev)

## Features

- 20 mini-games in one arcade experience.
- Individual game leaderboards.
- Global leaderboard summary.
- Score tracking and high-score statistics.
- Achievement unlocking and retrieval.
- Persistent backend storage.

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** TypeScript, Hono
- **Runtime:** Cloudflare Workers
- **Database:** Cloudflare Durable Objects with SQLite
- **Deployment:** Wrangler

## Run Locally

**Prerequisites:** Node.js and npm.

```bash
git clone https://github.com/Sri-Sathwika/arcade-20-mini-games-universe.git
cd arcade-20-mini-games-universe
npm install
npx wrangler dev
```

## Deploy

```bash
npx wrangler login
npx wrangler deploy
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/scores/:gameId` | Retrieve game scores |
| POST | `/api/scores` | Submit a score |
| GET | `/api/leaderboards` | Global leaderboard |
| GET | `/api/stats` | Game statistics |
| GET | `/api/achievements` | Retrieve achievements |
| POST | `/api/achievements` | Unlock an achievement |

## Project Structure

```text
.
├── public/          # Frontend assets
├── src/
│   └── index.ts     # Worker and API
├── wrangler.json    # Cloudflare configuration
├── package.json
└── README.md
```

## Deployment

The project is configured for Cloudflare Workers deployment from the `main` branch.
