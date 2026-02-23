# AI Agent Starter — Next.js + Supabase + Claude

## Quick Start

```bash
cp .env.example .env.local
# Fill in your keys
npm install
npm run dev
```

## Structure

```
src/
├── app/
│   ├── api/chat/route.ts    # Chat API endpoint
│   ├── page.tsx              # Chat UI
│   ├── layout.tsx
│   └── globals.css
└── lib/
    ├── claude.ts             # Claude SDK wrapper + agent loop
    └── supabase/
        ├── client.ts         # Browser client
        └── server.ts         # Server client (service role)
```

## Key Features

- **`chat()`** — Simple multi-turn conversation
- **`complete()`** — Single-turn completion
- **`agentLoop()`** — Full tool-use agent loop with max iterations
- **Supabase** — Client + server clients ready to go
- **Zod validation** — Request validation on API routes
- **Tailwind v4** — Styling

## Customization

1. Add tools in `claude.ts` → pass to `agentLoop()`
2. Add Supabase tables for conversation history
3. Add auth via Supabase Auth
4. Add streaming via `anthropic.messages.stream()`

## Deploy

Works on Vercel, Railway, or any Node.js host.
Set environment variables from `.env.example`.
