# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Musical-Vibe is a monorepo AI commercial music generation platform. Users record audio → AI generates a professional track → distribute to 150+ streaming platforms (Spotify, Apple Music, etc.) → earn royalties. Includes a luxury-themed web app (Vue 3), mobile app (React Native + Expo), and Node.js backend.

## Monorepo Structure

```
apps/web/       Vue 3 + TypeScript + Vite + Tailwind CSS + Pinia
apps/mobile/    React Native + Expo + TypeScript
apps/backend/   Node.js + Express + TypeScript + Mongoose
packages/shared-types/   Shared TypeScript interfaces (User, Track, Subscription, etc.)
packages/ui-tokens/      Design tokens (colors, spacing) shared across apps
```

## Commands

### Root (run from repo root)
```bash
npm install          # Install all workspaces
npm run dev          # Start all apps concurrently
npm run dev:web      # Web app only (port 5173)
npm run dev:backend  # Backend only (port 4000)
npm run dev:mobile   # Expo mobile app
npm run build        # Build all apps
npm run lint         # Lint all apps
npm run type-check   # TypeScript check all apps
```

### Web app (apps/web/)
```bash
npm run dev          # Vite dev server at http://localhost:5173
npm run build        # Type-check + Vite build to dist/
npm run preview      # Preview production build
npm run test         # Vitest unit tests
```

### Backend (apps/backend/)
```bash
npm run dev          # ts-node-dev with hot reload, port 4000
npm run build        # tsc compile to dist/
npm run start        # Run compiled dist/index.js
npm run test         # Jest tests
```

### Mobile (apps/mobile/)
```bash
npm run dev          # expo start (scan QR with Expo Go)
npm run android      # Run on Android emulator
npm run ios          # Run on iOS simulator
npm run build:android  # EAS cloud build
```

## Architecture

### Web App Data Flow
User records audio (Web Audio API + MediaRecorder) → `useAudioRecorder` composable → uploaded to backend `/api/v1/generation/upload` → generation params selected in `StudioPage.vue` → POST `/api/v1/generation/generate` → polling `GenerationStore` → on completion track available in `LibraryPage.vue` → distribute via `DistributionPage.vue` → Stripe payment → OTT platforms.

### Key Web App Files
- `src/pages/LandingPage.vue` — Marketing landing page with all sections
- `src/pages/dashboard/StudioPage.vue` — 4-step wizard: Record → Style → Generate → Preview
- `src/components/animations/FloatingNotes.vue` — Canvas-based floating musical note ambient animation
- `src/components/animations/MusicStickers.vue` — Decorative SVG sticker overlays
- `src/components/layout/DashboardLayout.vue` — Sidebar layout for authenticated pages
- `src/stores/generation.store.ts` — Manages generation job polling
- `src/stores/player.store.ts` — Global Howler.js audio player state
- `src/composables/useAudioRecorder.ts` — Web Audio API + MediaRecorder wrapper

### Backend Architecture
Express + Mongoose (MongoDB). Generation uses a simulated async process (`simulateGeneration` in `generation.routes.ts`) — replace with BullMQ + real AI provider calls for production. Stripe webhooks handled in `webhook.routes.ts`. Auth uses JWT (24h access tokens).

### Mobile App
Bottom tab navigation with a prominent center Studio tab. All screens use `expo-av` for audio. State via Zustand stores (not yet wired to backend — `src/store/` directory).

## Design System

**Luxury dark theme** — deep black backgrounds, gold (`#F0C040`) accents, purple (`#8B5CF6`) for secondary, cyan (`#22D3EE`) for waveforms.

Tailwind custom colors live in `apps/web/tailwind.config.ts` under `mv.*`. CSS variables defined in `src/assets/styles/main.css`. Mobile theme tokens in `apps/mobile/src/theme/index.ts`.

Glass card: `background: rgba(26,26,38,0.7); backdrop-filter: blur(20px); border: 1px solid rgba(240,192,64,0.12)`

Font stack: **Playfair Display** (headings), **Inter** (body), **Orbitron** (BPM/numeric).

## Environment Variables

Copy `.env.example` to `.env` in each app directory.

Critical variables:
- `VITE_API_BASE_URL` — web app points to backend
- `VITE_STRIPE_PUBLISHABLE_KEY` — Stripe frontend key
- `STRIPE_SECRET_KEY` — backend Stripe key
- `STRIPE_PRICE_CREATOR/PRO/LABEL` — must be created in Stripe dashboard
- `AI_PROVIDER_API_KEY + AI_PROVIDER_BASE_URL` — replace mock generation with real AI (Suno/Replicate/Udio)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — must be changed in production

## Production Integrations (Currently Mocked)

| Feature | Current State | Production Integration |
|---------|--------------|----------------------|
| AI music generation | `simulateGeneration()` with fake progress | Suno AI / Replicate / Udio API — swap in `ai-provider.service.ts` |
| Audio storage | No-op (keys stored, no actual upload) | AWS S3 / Cloudflare R2 via `storageService` |
| OTT distribution | Stub response | DistroKid API / TuneCore API |
| Job queues | `setTimeout` simulation | BullMQ + Redis |
| Email notifications | Not implemented | Resend / SendGrid |

## Stripe Setup

1. Create products/prices in Stripe dashboard for Creator/Pro/Label plans
2. Set `STRIPE_PRICE_CREATOR`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_LABEL` env vars
3. Configure webhook endpoint at `/api/v1/webhooks/stripe` in Stripe dashboard
4. Set `STRIPE_WEBHOOK_SECRET` from webhook signing secret
