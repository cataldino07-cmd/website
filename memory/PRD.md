# CutCritic — PRD

## Original Problem Statement
Build a premium web app called CutCritic — an AI feedback platform for video editors. Users create account, choose plan, upload video, select style/focus/tone, and receive detailed AI feedback (score + summary + what's working + improvements + quick fixes + detailed breakdown + style tips). Free trial: 14 days, 3 uploads, one-time. Pro €12/mo. Studio €29/mo. Monthly/yearly toggle (yearly 20% off). Dark, premium, cinematic UI (Frame.io / DaVinci Resolve inspired).

## Architecture
- Frontend: React 19 + React Router 7 + Tailwind + shadcn/ui + Sonner
- Backend: FastAPI + Motor (MongoDB) + emergentintegrations
- AI: Claude Sonnet 4.5 via Emergent Universal Key
- Auth: JWT (email/password) + Emergent-managed Google Auth
- Storage: Emergent Object Storage for video uploads
- Persistence: MongoDB (users, user_sessions, videos, analyses)

## User Personas
1. Freelance video editor working with clients
2. Content creator publishing short-form social
3. Agency team reviewing internal cuts

## Core Requirements (static)
- Account required before upload/analysis
- Plan selection required before analysis
- Free trial: 14 days & 3 uploads max, one-time per account
- Premium dark cinematic UI (colors + fonts per spec)
- AI feedback adapts to selected style + tone (gentle/balanced/brutal)

## Implemented (Feb 2026)
- Homepage with hero + what-we-analyze + pricing preview + CTA
- Login / Signup (email/password + Google via Emergent Auth)
- Auth callback route to exchange session_id
- Pricing page with monthly/yearly toggle & Pro highlighted
- ChoosePlan gate after signup (Free trial / Pro / Studio)
- Dashboard: welcome, plan stat, trial counter, upload CTA, recent analyses
- Upload page: drag-drop, video preview, style + focus + tone + context selection
- Analyzing loading screen: video thumb, style badge, focus chips, amber progress bar, cycling status messages
- Feedback report: score, summary, working/improve, quick fixes, expandable detailed breakdown, style tips, copy report
- How-it-works page
- Backend endpoints for auth, plan, upload, analyses
- Object storage integration for video files
- Claude Sonnet 4.5 integration for structured JSON feedback report

## Deferred / Backlog
- P1: Add PDF export of report (Pro/Studio benefit)
- P2: Batch analysis + version comparison (Studio)
- P2: Team workspace + private notes
- P2: API access for Studio
- P3: Streaming AI response
- P3: Watermark for free trial reports

## Feb 2026 — Stripe added
- Provisioned Stripe claimable sandbox (Italy, EUR) with 4 recurring prices: pro_monthly €12, pro_yearly €115, studio_monthly €29, studio_yearly €278
- Tax handling: **SMP enabled** (Stripe manages tax, compliance, fraud, disputes — +3.5%/transaction) with automatic Stripe Tax fallback
- New backend endpoints: POST /api/payments/checkout, GET /api/payments/status/{session_id}, POST /api/stripe/webhook (idempotent)
- Frontend: Pricing + ChoosePlan Get Pro/Studio buttons redirect to real Stripe checkout; /payment/success polls status and upgrades user
- Old /api/plan/upgrade restricted to admin (legacy)
- Sandbox onboarding URL (share with client to claim real account): [claim your Stripe account](https://dashboard.stripe.com/onboard_sandbox/YWNjdF8xVG83ODFCQlVld2E4blRzLDE3ODM)
