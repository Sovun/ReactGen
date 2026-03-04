# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma, run migrations
npm run dev          # Start dev server on localhost:3000 (uses Turbopack)
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run all tests with Vitest
npx vitest run src/path/to/file.test.ts  # Run a single test file
npm run db:reset     # Reset and re-run all migrations (destructive)
```

The dev server requires `NODE_OPTIONS='--require ./node-compat.cjs'` (already set in the npm script).

## Environment

Copy `.env` and set `ANTHROPIC_API_KEY` for real AI generation. Without it, the app uses a `MockLanguageModel` that generates static component templates (Counter, Form, Card).

## Architecture

UIGen is an AI-powered React component generator with live preview. The user describes a component in a chat interface; the AI generates/edits files in a virtual (in-memory) file system; the result is rendered live in an iframe.

### Core Data Flow

```
ChatInterface → POST /api/chat/route.ts → Vercel AI SDK (streamText)
    ↓
getLanguageModel() → Claude Haiku 4.5 or MockLanguageModel
    ↓
AI uses tools: str_replace_editor (text edits), file_manager (directory ops)
    ↓
VirtualFileSystem (lib/file-system.ts) — in-memory, never writes to disk
    ↓
FileSystemProvider (lib/contexts/file-system.tsx) — React context
    ↓
PreviewFrame (components/preview/) — executes code via Babel in iframe
```

On AI completion, if the user is authenticated, the project (messages + file system) is saved to SQLite via Prisma server actions.

### Key Files

- `src/app/api/chat/route.ts` — AI streaming endpoint; injects system prompt, runs up to 40 steps
- `src/lib/provider.ts` — Returns Claude model or MockLanguageModel; Claude uses `claude-haiku-4-5` model
- `src/lib/file-system.ts` — Virtual file system: in-memory tree, CRUD ops, serializable
- `src/lib/tools/` — AI tool definitions (`str_replace_editor`, `file_manager`)
- `src/lib/transform/jsx-transformer.ts` — Babel standalone transforms JSX/TS, removes CSS imports
- `src/lib/prompts/` — System prompts for the AI
- `src/lib/auth.ts` — JWT auth (7-day expiry, httpOnly cookies)
- `src/lib/contexts/` — `ChatProvider` (useChat hook state) and `FileSystemProvider`
- `src/actions/` — Next.js server actions for project CRUD
- `prisma/schema.prisma` — SQLite schema: `User` (id, email, password) and `Project` (id, name, userId, messages JSON, data JSON)

### UI Layout

Split-pane layout in `src/app/main-content.tsx`:
- **Left 35%**: Chat (`components/chat/`)
- **Right 65%**: Toggle between Preview (`components/preview/PreviewFrame.tsx`) and Code (`components/editor/`)

### Authentication

JWT stored in httpOnly cookies. Anonymous users get a temporary session tracked via localStorage (`lib/anon-work-tracker.ts`). Authenticated users have projects persisted in the database.

## Tech Stack

- **Next.js 15** (App Router, Turbopack)
- **React 19**, TypeScript 5
- **Tailwind CSS v4**, Radix UI / shadcn-style components
- **Vercel AI SDK** (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/react`)
- **Prisma** with SQLite
- **Monaco Editor** for code display
- **Babel standalone** for in-browser JSX transformation
- **Vitest** + Testing Library for tests
