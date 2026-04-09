<div align="center">

# 🎵 Musical Vibe

### AI-Powered Commercial Music Generation & Distribution Platform

<br/>

**Record your voice. Let AI compose the music. Distribute to the world.**

<br/>

[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![React Native](https://img.shields.io/badge/React_Native-0.74-61dafb?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.0-47a248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-6772e5?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

<br/>

> A luxury-themed monorepo platform where users record audio, AI generates a professional track,
> and the track distributes to **150+ streaming platforms** — earning real royalties.

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Design System](#-design-system)
- [Subscription Plans](#-subscription-plans)
- [Production Integrations](#-production-integrations)
- [Contributing](#-contributing)

---

## 🌟 Overview

**Musical Vibe** is a full-stack AI music creation and monetization platform. It bridges the gap between idea and income — anyone can hum a melody, describe a vibe, and receive a professionally produced track ready for the world's biggest streaming platforms.

```
User records audio  →  AI generates a track  →  Distribute to Spotify, Apple Music & 150+ platforms  →  Earn royalties
```

The platform consists of:
- **Web App** — Vue 3 luxury SPA with a dark-gold aesthetic
- **Mobile App** — React Native (Expo) for iOS & Android
- **Backend API** — Node.js + Express + MongoDB
- **Shared Packages** — TypeScript types and design tokens across all apps

---

## ✨ Features

### 🎙️ Audio Recording
- Browser-native microphone recording via **Web Audio API** & **MediaRecorder**
- Real-time **waveform visualization** during recording
- Live timer, animated pulse rings, and microphone glow effects
- Mobile recording via **Expo AV** with permission handling

### 🤖 AI Music Generation
- Select **genre** (Hip-Hop, Electronic, Jazz, Classical, Pop, Rock, R&B, Ambient)
- Choose up to **3 moods** (Energetic, Melancholic, Romantic, Dark, Uplifting, etc.)
- Adjust **tempo** (60–180 BPM), **energy level** (0–100%), and **production style**
- Watch **live progress** with animated EQ bars and status messages through 6 generation stages
- Preview generated track with waveform scrubber, BPM & key display

### 🌍 Music Distribution
- Distribute to **8+ major platforms**: Spotify, Apple Music, YouTube Music, Amazon Music, Tidal, Deezer, Pandora, SoundCloud
- **$1.99 per platform** — pay only for what you use
- Stripe-powered secure checkout with **Payment Intents**
- Track distribution status and per-platform analytics

### 📚 Library Management
- Full CRUD for your generated tracks
- **Search & filter** by status (generating, ready, distributed, failed)
- One-click **download** (MP3 / FLAC / WAV based on plan)
- **Global audio player** — persistent bottom bar with scrubber, volume control (Howler.js)

### 💳 Subscription System
- 4 tiers: **Free → Creator → Pro → Label**
- Monthly and annual billing (20% discount annually)
- Stripe subscription management with webhook handling

### 📊 Analytics Dashboard
- Tracks generated, total streams, revenue earned, distribution count
- Per-track stream and download statistics
- Real-time stat cards with animated counters

---

## 📸 Screenshots

### 🏠 Landing Page
> Luxury dark-themed marketing page with animated floating musical notes, genre showcase, pricing, and testimonials.

![Landing Page](docs/screenshots/landing-page.png)

---

### 🔐 Authentication
> Clean sign-in and registration pages with glass-morphism card design and gold accent inputs.

| Sign In | Register |
|:---:|:---:|
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register.png) |

---

### 📊 Dashboard
> Personalized welcome screen with animated stat cards showing tracks generated, streams, revenue, and distributions.

![Dashboard](docs/screenshots/dashboard.png)

---

### 🎙️ Studio — Step 1: Record
> Animated microphone button with pulsing red rings while recording. Live waveform bars visualize audio input in real time.

![Studio Record](docs/screenshots/studio-record.png)

---

### 🎛️ Studio — Step 2: Style Selection
> Genre grid, mood chips, tempo slider, production style selector, and energy level control for full creative customization.

![Studio Style](docs/screenshots/studio-style.png)

---

### ⚡ Studio — Step 3: AI Generation
> Orbiting music note animation with animated EQ bars and a live progress bar showing the current generation stage.

![Studio Generating](docs/screenshots/studio-generating.png)

---

### 🎧 Studio — Step 4: Preview
> Waveform scrubber with playhead, track metadata (title, BPM, key, genre), and action buttons for download and distribution.

![Studio Preview](docs/screenshots/studio-preview.png)

---

### 📂 Library
> Grid of generated tracks with status badges, play/pause controls, waveform thumbnails, and action menus.

![Library](docs/screenshots/library.png)

---

### 🌐 Distribution
> Multi-platform selection with platform logos, pricing breakdown, and Stripe checkout modal.

![Distribution](docs/screenshots/distribution.png)

---

### 💰 Plans & Pricing
> Side-by-side plan cards with feature comparison, annual/monthly toggle, and a highlighted "Most Popular" Pro tier.

![Plans](docs/screenshots/plans.png)

---

### 📱 Mobile App
> React Native app with bottom tab navigation, Studio recording screen, Library, and Profile.

| Home | Studio | Library |
|:---:|:---:|:---:|
| ![Mobile Home](docs/screenshots/mobile-home.png) | ![Mobile Studio](docs/screenshots/mobile-studio.png) | ![Mobile Library](docs/screenshots/mobile-library.png) |

---

## 🛠️ Tech Stack

### Web App (`apps/web`)

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | Vue 3 (Composition API) | 3.5.0 |
| Build Tool | Vite | 5.4.0 |
| Language | TypeScript | 5.5.0 |
| State Management | Pinia | 2.2.0 |
| Routing | Vue Router | 4.4.0 |
| Styling | Tailwind CSS | 3.4.0 |
| HTTP Client | Axios | 1.7.0 |
| Audio Playback | Howler.js | 2.2.4 |
| Animations | GSAP | 3.12.0 |
| Testing | Vitest + Vue Test Utils | 2.0.0 |

### Backend (`apps/backend`)

| Category | Technology | Version |
|----------|-----------|---------|
| Runtime | Node.js | ≥20.0.0 |
| Framework | Express | 4.19.0 |
| Language | TypeScript | 5.5.0 |
| Database | MongoDB + Mongoose | 8.0.0 |
| Queue | BullMQ + Redis | 5.0.0 |
| Authentication | JWT + bcryptjs | jsonwebtoken 9.0 |
| Payments | Stripe | 16.0.0 |
| File Storage | AWS S3 SDK | v3 |
| Dev Server | tsx watch | — |
| Testing | Jest + Supertest | 30.3.0 |

### Mobile App (`apps/mobile`)

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | React Native | 0.74.0 |
| Platform | Expo | 51.0.0 |
| Language | TypeScript | 5.5.0 |
| State Management | Zustand | 4.5.0 |
| Navigation | React Navigation (Bottom Tabs + Stack) | 6.x |
| Audio | Expo AV | 14.0.0 |
| Payments | Stripe React Native | 0.38.0 |
| Animations | Lottie React Native | 6.7.0 |
| Storage | Expo Secure Store | 13.0.0 |

### Shared Packages

| Package | Purpose |
|---------|---------|
| `@musical-vibe/shared-types` | TypeScript interfaces: User, Track, GenerationJob, Subscription, Distribution |
| `@musical-vibe/ui-tokens` | Color, spacing, and typography design tokens |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Musical Vibe Platform                     │
├───────────────┬─────────────────────┬───────────────────────────┤
│   Web App     │    Mobile App       │      Backend API           │
│  (Vue 3 SPA)  │  (React Native)     │  (Express + MongoDB)       │
│  Port: 5173   │  Expo Go / EAS      │  Port: 4000                │
├───────────────┴─────────────────────┴───────────────────────────┤
│                     Shared Packages                              │
│         shared-types  ·  ui-tokens                              │
└─────────────────────────────────────────────────────────────────┘

Web App Data Flow:
─────────────────
  🎙 Record Audio (Web Audio API + MediaRecorder)
       │
       ▼
  📤 Upload to /api/v1/generation/upload
       │
       ▼
  🎛 Configure Style (genre, mood, tempo, energy)
       │
       ▼
  🚀 POST /api/v1/generation/generate  →  GenerationJob created
       │
       ▼
  🔄 Poll /api/v1/generation/jobs/:id  (every 2s)
       │
       ▼
  ✅ Track ready in Library
       │
       ▼
  💸 Select platforms  →  Stripe Checkout  →  Distribution API
       │
       ▼
  🌍 Live on Spotify, Apple Music & 150+ platforms
```

### State Management (Pinia Stores)

```
auth.store        → user session, login/register/logout
generation.store  → job polling, progress tracking, audio upload
player.store      → global Howler.js audio player state
track.store       → library CRUD, search, pagination
```

---

## 📁 Project Structure

```
musical-vibe/
├── apps/
│   ├── web/                        # Vue 3 Web Application
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── LandingPage.vue         # Marketing homepage
│   │   │   │   ├── LoginPage.vue           # Authentication
│   │   │   │   ├── RegisterPage.vue        # Registration
│   │   │   │   ├── PlansPage.vue           # Subscription pricing
│   │   │   │   └── dashboard/
│   │   │   │       ├── DashboardPage.vue   # Stats & overview
│   │   │   │       ├── StudioPage.vue      # 4-step music creation wizard
│   │   │   │       ├── LibraryPage.vue     # Track management
│   │   │   │       └── DistributionPage.vue # Platform distribution
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── AppHeader.vue
│   │   │   │   │   ├── AppFooter.vue
│   │   │   │   │   └── DashboardLayout.vue # Sidebar + top bar
│   │   │   │   ├── animations/
│   │   │   │   │   ├── FloatingNotes.vue   # Canvas ambient animation
│   │   │   │   │   └── MusicStickers.vue   # SVG sticker overlays
│   │   │   │   ├── audio/
│   │   │   │   │   ├── AudioPlayer.vue     # Global player bar
│   │   │   │   │   └── WaveformVisualizer.vue
│   │   │   │   └── ui/
│   │   │   │       ├── MvButton.vue        # Gold/ghost/purple/cyan/danger
│   │   │   │       ├── MvCard.vue
│   │   │   │       ├── MvModal.vue
│   │   │   │       ├── MvProgress.vue
│   │   │   │       └── MvToast.vue
│   │   │   ├── stores/
│   │   │   │   ├── auth.store.ts
│   │   │   │   ├── generation.store.ts
│   │   │   │   ├── player.store.ts
│   │   │   │   └── track.store.ts
│   │   │   ├── services/
│   │   │   │   ├── api.ts              # Axios + JWT interceptors
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── track.service.ts
│   │   │   │   ├── generation.service.ts
│   │   │   │   └── payment.service.ts
│   │   │   ├── composables/
│   │   │   │   └── useAudioRecorder.ts # Web Audio API wrapper
│   │   │   └── router/index.ts
│   │   └── tailwind.config.ts          # Design tokens
│   │
│   ├── backend/                    # Node.js API
│   │   └── src/
│   │       ├── routes/
│   │       │   ├── auth.routes.ts
│   │       │   ├── generation.routes.ts
│   │       │   ├── track.routes.ts
│   │       │   ├── distribution.routes.ts
│   │       │   ├── payment.routes.ts
│   │       │   └── webhook.routes.ts
│   │       ├── models/
│   │       │   ├── user.model.ts
│   │       │   ├── track.model.ts
│   │       │   └── generation-job.model.ts
│   │       ├── middleware/
│   │       │   ├── auth.middleware.ts
│   │       │   └── error.middleware.ts
│   │       └── services/
│   │           ├── ai-provider.service.ts  # Swap for real AI (Suno/Udio)
│   │           └── storage.service.ts      # AWS S3
│   │
│   └── mobile/                     # React Native App
│       └── src/
│           ├── screens/
│           │   ├── HomeScreen.tsx
│           │   ├── StudioScreen.tsx
│           │   ├── LibraryScreen.tsx
│           │   ├── ProfileScreen.tsx
│           │   └── PlansScreen.tsx
│           ├── navigation/index.tsx    # Tab + Stack navigator
│           ├── store/                  # Zustand stores
│           └── theme/index.ts          # Design tokens
│
└── packages/
    ├── shared-types/               # TypeScript interfaces
    └── ui-tokens/                  # Colors, spacing, typography
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 20.0.0
- **npm** ≥ 9.0.0
- **MongoDB** (local or Atlas) — or let the app auto-start an in-memory instance
- **Expo Go** app on your phone (for mobile development)

### 1. Clone & Install

```bash
git clone https://github.com/your-username/musical-vibe.git
cd musical-vibe
npm install
```

### 2. Configure Environment Variables

```bash
# Web app
cp apps/web/.env.example apps/web/.env

# Backend
cp apps/backend/.env.example apps/backend/.env
```

Edit `apps/backend/.env` with at minimum:
```env
MONGODB_URI=mongodb://localhost:27017/musical-vibe
JWT_SECRET=your-secret-key-here
PORT=4000
```

### 3. Start Development Servers

```bash
# Start everything (web + backend + mobile)
npm run dev

# Or start individually:
npm run dev:web        # Web app  → http://localhost:5173
npm run dev:backend    # API      → http://localhost:4000
npm run dev:mobile     # Expo     → scan QR with Expo Go
```

### 4. Create Your Account

Open [http://localhost:5173](http://localhost:5173), click **Get Started**, and register.

> **Note:** Without `MONGODB_URI` set, the backend auto-starts an **in-memory MongoDB** instance.
> Data will reset on server restart. Set a real URI for persistence.

---

## 🔑 Environment Variables

### Backend (`apps/backend/.env`)

```env
# Server
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database
MONGODB_URI=mongodb://localhost:27017/musical-vibe
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=24h

# Stripe (create at dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_CREATOR=price_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_LABEL=price_...

# AWS S3 (for audio file storage)
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
S3_BUCKET_NAME=musical-vibe-audio

# AI Provider (replace mock generation)
AI_PROVIDER_API_KEY=...
AI_PROVIDER_BASE_URL=https://api.suno.ai

# Email (optional)
RESEND_API_KEY=re_...
FROM_EMAIL=noreply@musicalvibe.com
```

### Web App (`apps/web/.env`)

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_APP_URL=http://localhost:5173
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/auth/register` | `{email, password, displayName}` | Create account |
| `POST` | `/api/v1/auth/login` | `{email, password}` | Get JWT token |
| `GET`  | `/api/v1/auth/me` | — | Get current user |
| `POST` | `/api/v1/auth/logout` | — | Invalidate session |

### Music Generation

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/generation/upload` | Upload audio recording (multipart, max 50MB) |
| `POST` | `/api/v1/generation/generate` | Start AI generation job |
| `GET`  | `/api/v1/generation/jobs/:jobId` | Poll job status & progress (0–100%) |
| `POST` | `/api/v1/generation/jobs/:jobId/cancel` | Cancel in-progress job |

### Tracks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/v1/tracks` | List all tracks (paginated) |
| `GET`  | `/api/v1/tracks/:id` | Get track with signed URLs |
| `PATCH`| `/api/v1/tracks/:id` | Update title / metadata |
| `DELETE`| `/api/v1/tracks/:id` | Delete track + S3 cleanup |
| `GET`  | `/api/v1/tracks/:id/download` | Get 1-hour download URL |

### Distribution & Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/distribution` | Submit track to platforms |
| `GET`  | `/api/v1/distribution` | List distribution records |
| `POST` | `/api/v1/payments/distribution-checkout` | Create Stripe Payment Intent ($1.99/platform) |
| `GET`  | `/api/v1/payments/history` | Payment history |
| `POST` | `/api/v1/webhooks/stripe` | Stripe webhook handler |

> All protected routes require `Authorization: Bearer <token>` header.

---

## 🎨 Design System

Musical Vibe uses a **luxury dark theme** with gold, purple, and cyan accents.

### Color Palette

```
Backgrounds              Accents
─────────────────────    ──────────────────────────────────
#050508  — Deep black    #F0C040  — Gold (primary CTA)
#0A0A0F  — Dark         #8B5CF6  — Purple (secondary)
#12121A  — Surface      #22D3EE  — Cyan (waveforms/tech)
#1A1A26  — Elevated     #C084FC  — Purple neon
                         #FFE080  — Gold shine
```

### Typography

| Role | Font | Usage |
|------|------|-------|
| Display | **Playfair Display** (serif) | Headlines, hero text |
| Body | **Inter** (sans-serif) | UI text, paragraphs |
| Tech/Numeric | **Orbitron** (monospace) | BPM, timers, stats |

### Glass Morphism Cards

```css
background: rgba(26, 26, 38, 0.7);
backdrop-filter: blur(20px);
border: 1px solid rgba(240, 192, 64, 0.12);
box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
```

### Animations

| Name | Effect | Used In |
|------|--------|---------|
| `float-up` | Particles rise with rotation | Landing page |
| `pulse-glow` | Gold shadow pulses | Recording button |
| `eq-bar` | Bars scale on Y axis | Generation screen |
| `waveform-pulse` | Height variation | Audio player |
| `fade-in-up` | Entrance scroll animation | All sections |
| `spin-slow` | 20s rotation | Loading states |
| `orbit` | Notes orbit a center point | Generation progress |

---

## 💰 Subscription Plans

| Feature | Free | Creator | Pro | Label |
|---------|:----:|:-------:|:---:|:-----:|
| Tracks / month | 3 | 15 | 60 | Unlimited |
| Download format | MP3 | MP3 | FLAC | WAV + FLAC |
| Distribution slots | — | 2 | 10 | Unlimited |
| API access | ✗ | ✗ | ✗ | ✓ |
| Priority generation | ✗ | ✗ | ✓ | ✓ |
| Price (monthly) | Free | $9.99 | $29.99 | $99.99 |
| Price (annual) | Free | $7.99 | $23.99 | $79.99 |

---

## 🔌 Production Integrations

The platform is built production-ready with swappable service integrations:

| Feature | Dev State | Production Integration |
|---------|-----------|------------------------|
| AI Music Generation | `simulateGeneration()` with 6-stage fake progress | [Suno AI](https://suno.ai) / [Replicate](https://replicate.com) / [Udio](https://udio.com) — swap in `ai-provider.service.ts` |
| Audio Storage | Fallback to public royalty-free samples | AWS S3 / Cloudflare R2 via `storage.service.ts` |
| OTT Distribution | Stub response | DistroKid API / TuneCore API |
| Job Queues | `setTimeout` simulation | BullMQ + Redis |
| Email Notifications | Not implemented | [Resend](https://resend.com) / SendGrid |
| File Uploads | In-memory | AWS S3 multipart with pre-signed URLs |

### Stripe Setup

1. Create **Products & Prices** in the [Stripe Dashboard](https://dashboard.stripe.com) for each plan
2. Set `STRIPE_PRICE_CREATOR`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_LABEL` environment variables
3. Configure a webhook endpoint pointing to `/api/v1/webhooks/stripe`
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

---

## 📦 Available Scripts

### Root (monorepo)

```bash
npm run dev           # Start all apps with Turborepo
npm run dev:web       # Web app only (port 5173)
npm run dev:backend   # Backend only (port 4000)
npm run dev:mobile    # Expo mobile app
npm run build         # Build all apps
npm run lint          # Lint all apps
npm run type-check    # TypeScript check all apps
```

### Web App (`apps/web/`)

```bash
npm run dev           # Vite dev server
npm run build         # Type-check + production build
npm run preview       # Preview production build
npm run test          # Vitest unit tests
```

### Backend (`apps/backend/`)

```bash
npm run dev           # tsx watch with hot reload
npm run build         # Compile TypeScript to dist/
npm run start         # Run compiled dist/index.js
npm run test          # Jest tests
```

### Mobile (`apps/mobile/`)

```bash
npm run dev           # Expo start (scan QR with Expo Go)
npm run android       # Android emulator
npm run ios           # iOS simulator
npm run build:android # EAS cloud build for Android
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">

**Built with ♪ by the Musical Vibe team**

*Record. Generate. Distribute. Earn.*

</div>
