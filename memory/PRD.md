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
- P1: Real Stripe checkout (currently mocked upgrade — sets plan directly)
- P1: PDF export of report (Pro/Studio benefit)
- P2: Batch analysis + version comparison (Studio)
- P2: Team workspace + private notes
- P2: API access for Studio
- P3: Streaming AI response
- P3: Watermark for free trial reports
