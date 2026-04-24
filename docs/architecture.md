# 🎫 Architecture: Whitelabel Support Ticketing System

This document outlines the technical architecture, data models, and business logic for the Whitelabel Support Ticketing System built with Next.js 15, PostgreSQL, and Prisma.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router, Server Actions)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: NextAuth.js (or JSON Web Tokens)
- **Emails**: SendGrid
- **Rich Text**: TipTap
- **Analytics**: Chart.js / Tremor

---

## 🔐 Role-Based Access Control (RBAC)

The system enforces a strict hierarchical permission model:

| Role | Permissions |
| :--- | :--- |
| **CLIENT** | Create tickets, view/comment on own tickets, receive email updates. |
| **AGENT** | View all tickets, assign tickets to self, update status, add internal notes, respond to clients. |
| **ADMIN** | Full system access, user management, analytics dashboard, system settings, delete tickets. |

### Access Guard Logic
- Middleware checks session role for route protection.
- Server-side checks ensure Clients cannot query tickets where `clientId != session.userId`.

---

## 📂 Database Schema (Conceptual)

### Key Models
- **User**: `id, email, name, role (ADMIN/AGENT/CLIENT), password, organizationId`
- **Ticket**: `id, title, description (HTML), status (OPEN/IN_PROGRESS/RESOLVED/CLOSED), priority (LOW/MEDIUM/HIGH/URGENT), clientId, agentId, createdAt, updatedAt`
- **Comment**: `id, ticketId, authorId, content (HTML), isInternal (Boolean), createdAt`
- **Organization**: `id, name, subdomain, themeColor, logoUrl` (For whitelabeling)

---

## 📝 Internal Notes Logic
**Agent Privacy**:
- Comments have an `isInternal` flag.
- When fetching comments for a ticket:
  - If `user.role == CLIENT`, filter out comments where `isInternal == true`.
  - If `user.role == AGENT/ADMIN`, show all comments.
- **Frontend**: Internal notes are highlighted with a distinct background (e.g., subtle yellow/amber) to prevent agents from accidentally sharing private info with clients.

---

## 🎨 Whitelabeling Strategy
- **Dynamic CSS Variables**: Primary colors and brands are stored in the `Organization` model and injected into the root layout as CSS variables (e.g., `--primary-color`).
- **Middleware Routing**: Use Next.js Multi-tenant middleware to detect organization via subdomain or custom domain.

---

## 📊 Analytics Dashboard
**Admin Metrics**:
- **Volume**: Tickets created vs. resolved over time (Line Chart).
- **Efficiency**: Average time to first response and average resolution time.
- **Distribution**: Tickets by status, priority, and agent assignment (Bar/Pie charts).
