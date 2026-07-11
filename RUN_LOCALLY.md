# Running Smart Swap 三民转转 Locally

The app has two independent parts — the **frontend** (which works on its own) and the **API server** (which adds real-time WebSocket chat and needs a database). You can run just the frontend if you don't need the chat feature.

---

## 1. Required Software

| Tool | Version | Notes |
|------|---------|-------|
| **Node.js** | v24 (LTS) | Install from https://nodejs.org |
| **pnpm** | v10 | `npm install -g pnpm@10` |
| **PostgreSQL** | v14+ | Only needed for the API server / chat |

---

## 2. ⚠️ Important: Platform Override Issue (macOS / Windows)

The `pnpm-workspace.yaml` file contains overrides that **exclude all non-Linux platform binaries** for `esbuild`, `rollup`, `lightningcss`, and `@tailwindcss/oxide`. These were added to save space on the Linux-only Replit server.

**On macOS or Windows, these overrides will break `pnpm install`.**

Before running `pnpm install`, open `pnpm-workspace.yaml` and **delete the entire `overrides:` block** (everything from the `overrides:` line to the end of the file).

---

## 3. Environment Variables

Create a `.env` file or set these in your shell before running commands.

**Frontend (`artifacts/smart-swap`):**
```
PORT=3000
BASE_PATH=/
```

**API Server (`artifacts/api-server`):**
```
PORT=8080
DATABASE_URL=postgresql://user:password@localhost:5432/smartswap
SESSION_SECRET=any-random-string
```

---

## 4. Install & Run

```bash
# From the project root — installs all workspace packages at once
pnpm install

# Run the frontend (Terminal 1)
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/smart-swap run dev
# → http://localhost:3000

# Run the API server (Terminal 2) — optional, only needed for chat
PORT=8080 pnpm --filter @workspace/api-server run dev
# → http://localhost:8080/api
```

---

## 5. Database Setup (API server only)

Create a PostgreSQL database locally, then push the schema:

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/smartswap \
  pnpm --filter @workspace/db run push
```

---

## 6. Production Build

```bash
# Build the frontend for production
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/smart-swap run build

# Output is in: artifacts/smart-swap/dist/public/
# Serve that folder with any static file server (nginx, serve, Caddy, etc.)
```

Example using the `serve` package:
```bash
npx serve artifacts/smart-swap/dist/public
```

---

## Summary

| Goal | What you need |
|------|--------------|
| Browse & list books only | Node 24, pnpm, remove Linux-only overrides |
| Full app with real-time chat | Above + PostgreSQL + API server env vars |
