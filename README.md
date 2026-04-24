# Support Nexus: Intelligent Whitelabel Support Platform

An enterprise-grade, "AI-First" ticketing ecosystem designed for role-based support workflows and intelligent triage. Built with Next.js 15, Gemini AI, and Real-Time persistence.

## 🚀 System Architecture

### 1. Intelligent RAG Pipeline
The system utilizes a Semantic Search flow to verify knowledge against documentation before escalating to human operatives.

```mermaid
graph TD
    A[New Ticket Submission] --> B{AI First Responder}
    B -- Semantic Search --> C[FAQ/Documentation Base]
    C --> D{Confidence Threshold?}
    D -- >80% --> E[AI Resolves Ticket]
    D -- <80% --> F[Intelligent Escalation]
```

### 2. Escalation State Machine (HITL)
Human-in-the-Loop hierarchy ensures tickets are routed to the least-loaded agent or overridden by Admin "God Mode."

```mermaid
graph LR
    A[AI Handled] -->|Escalate| B[Agent Queue]
    B -->|Least-Loaded Auth| C[Agent Assigned]
    C -->|Admin Override| D[Master Admin Handling]
    C -->|Resolved| E[Closure & CSAT]
    D -->|Resolved| E
```

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, Server Actions) |
| **Database** | PostgreSQL (Prisma ORM) |
| **Real-Time** | Pusher (WebSockets) |
| **AI Intelligence** | Google Gemini 2.0 Flash / Vercel AI SDK |
| **Styling** | Tailwind CSS (Premium Dark Theme) |
| **Analytics** | Recharts (Time-Series BI) |

## 📦 Vercel Deployment Guide

### 1. Database Provisioning
This project requires a PostgreSQL instance. We recommend **Neon.tech** or **Supabase**.
- Ensure you have two URLs: `DATABASE_URL` (with pooling) and `DIRECT_URL` (direct connection for migrations).

### 2. Vercel Dashboard Calibration (CRITICAL)
Because the codebase exists in the `scratch/` directory, you must configure the following in the Vercel Project Settings:
- **Root Directory**: `scratch`
- **Build Command**: `prisma generate && next build`
- **Output Directory**: `scratch/.next` (Managed automatically if Root Directory is set).
- **Ignored Build Step**: If you want to skip builds for the parent repo, use `if [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then exit 1; else exit 0; fi` (Optional).

### 3. Required Environment Variables
Add the following keys to your **Vercel Project Settings > Environment Variables**:

- **Database**:
  - `DATABASE_URL` (Connection pooling URL)
  - `DIRECT_URL` (Direct database URL for migrations)
- **AI Engine**:
  - `GOOGLE_GENERATIVE_AI_API_KEY`
- **Real-Time (Pusher)**:
  - `PUSHER_APP_ID`, `PUSHER_SECRET`, `PUSHER_KEY`, `NEXT_PUBLIC_PUSHER_KEY`, `NEXT_PUBLIC_PUSHER_CLUSTER`
- **Security**:
  - `NEXTAUTH_SECRET` (Random string for encrypted session management)

### 4. Finalizing the Cloud Environment
Once deployed, run these commands from your local `scratch` terminal to sync the production database:

```bash
# 1. Sync Production Schema
npx prisma migrate deploy

# 2. Hydrate with Master Seed (60 Realistic Tickets)
npx prisma db seed
```

## ✨ Core Features
- **Semantic First Responder**: Automated triage using Gemini AI with RAG.
- **Least-Loaded Assignment**: Intelligent load balancing across available agents.
- **Master Admin Console**: Global policy control (SLA thresholds, AI confidence).
- **Time-Series Analytics**: Realistic performance tracking and CSAT reporting.
- **Real-Time Queue**: Instant notifications and ticket status pulses via Pusher.
