# Worldopoly

A multiplayer board game built with a TypeScript monorepo.

## Structure

```
client/    – React + Vite frontend (Tailwind CSS, Zustand, Socket.IO client)
server/    – Express + Socket.IO backend (SQLite, game engine)
shared/    – Shared types, constants, and utilities
```

## Prerequisites

- Node.js 18+
- npm 9+

## Setup

```bash
npm install
npm run build:shared
```

## Development

```bash
npm run dev
```

Runs both the server and client concurrently with hot reload.

- **Client:** http://localhost:5173
- **Server:** http://localhost:3000

## Commands

| Command               | Description                  |
|-----------------------|------------------------------|
| `npm run dev`         | Start dev servers            |
| `npm run build`       | Build all packages           |
| `npm test`            | Run all tests                |
| `npm run lint`        | Type-check all packages      |
| `npm run typecheck`   | Run full type checking       |

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Zustand, Socket.IO, Framer Motion
- **Backend:** Express, Socket.IO, SQLite (better-sqlite3)
- **Shared:** TypeScript, Vitest
