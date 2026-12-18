# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **University students:** Manage lectures, assignment deadlines, exams, and organization schedules while receiving schedule changes in chat groups and needing timely reminders without opening a calendar app.
- **Office workers:** Track meetings, appointments, deadlines, and frequent schedule changes received during work conversations, synced with Google Calendar.
- **Freelancers, entrepreneurs, and business owners:** Juggle multiple clients, projects, and deadlines on the move using voice notes, categories, priorities, and multi-interval reminders.
- **System administrators (secondary):** Platform operators responsible for monitoring system health, webhook/integration status, notification delivery, and operational/security logs without unrestricted access to private user calendars or conversations.

## Product Purpose

WhatsApp AI Scheduler is an AI-powered personal scheduling and productivity assistant that turns natural-language WhatsApp text messages and voice notes into structured calendar events, tasks, and reminders, synchronized with Google Calendar and paired with a centralized web dashboard.

It exists to eliminate the friction of manual calendar forms and prevent commitments received in daily conversations from being forgotten. Success means users can reliably create, update, query, and receive reminders for their schedules as effortlessly as sending a WhatsApp message, with full visibility and control in the web dashboard.

## Positioning

"Manage your schedule by simply telling your assistant what you need to remember." Unlike standalone calendar apps that require structured form entry, WhatsApp AI Scheduler meets users inside a single shared WhatsApp Business number with Indonesian-first natural language and voice-note understanding, backed by an internal database as the source of truth, Google Calendar synchronization, and a companion web dashboard for visual schedule, task, and AI-activity management.

## Operating Context

- **WhatsApp (shared Business number):** Primary conversational interface for creating, updating, querying, and receiving reminders via text and voice notes.
- **Web Dashboard (Next.js):** Full-scope web surface covering public landing/onboarding, authentication, registered-user visual schedule/task/reminder/conversation/AI-activity management, and administrative system monitoring.
- **Google Calendar:** External synchronization target so schedules also surface in native Android/iOS device calendars via existing Google account sync.

## Capabilities and Constraints

- **Confirmed web scope:** Full PRD scope across Landing/Auth, Registered User Web Dashboard (calendar/events, tasks & deadlines, reminders, WhatsApp conversation history, AI activity visibility, Google Calendar sync status, account & notification preferences), and Admin Monitoring (system health, failed webhooks, notification delivery, operational/audit logs).
- **Technical baseline:** Next.js 16, TypeScript, Tailwind CSS v4 (scaffolded in repo); planned backend & integrations include Supabase (PostgreSQL with Row Level Security + Auth), WhatsApp Cloud API, OpenAI API (NLP + speech-to-text), Google Calendar API, and Redis + BullMQ background workers.
- **Data isolation & security:** Strict per-user data isolation (RLS), server-side validation, protected OAuth/calendar tokens, and audited administrative access that does not expose private user content unnecessarily.
- **Out of scope for MVP:** Native iOS/Android apps, direct device-local calendar APIs (EventKit/Calendar Provider), Apple/Outlook calendar integrations, billing/subscriptions, and group-chat bot participation.
- **Explicitly undecided product policies (from PRD Section 22):** Registration entry point (WhatsApp-first vs. dashboard-first vs. both), Google Calendar sync direction (one-way vs. two-way), event sharing scope (personal-only vs. shared), default event duration (60 min recommended), new event confirmation policy, voice-note audio retention, event deletion policy (soft vs. hard), and default reminder intervals.

## Brand Commitments

- **Working name:** WhatsApp AI Scheduler.
- **Primary language:** Indonesian, with extensibility for additional languages.
- **Assets:** No final logo, brand marks, or custom media assets exist in the repository yet.

## Evidence on Hand

- `PRD.md` — Comprehensive Product Requirements Document (v2.0) covering personas, functional requirements, data/API/AI expectations, acceptance criteria, and roadmap.
- **Absences (do not fabricate):** No production testimonials, pricing tiers, usage benchmarks, or deployed URLs exist.

## Product Principles

1. **Conversation first, visual control when needed:** Capturing a commitment must feel as fast as sending a chat or voice note; the web dashboard exists to give clear visual oversight, bulk management, and trust in what the AI did.
2. **Reliable time interpretation over flashy automation:** Accurate dates, timezones, conflict detection, and explicit confirmation on ambiguous or destructive changes matter more than speculative productivity features.
3. **Internal source of truth with dependable sync:** Platform data remains authoritative and isolated per user while keeping Google Calendar and reminders reliably in sync.
4. **Transparent AI actions:** Users can inspect what the assistant understood, created, or modified across their conversation history and AI activity log.

## Accessibility & Inclusion

- Target **WCAG 2.2 AA** conformance across all web surfaces (Landing/Auth, User Dashboard, Admin Monitoring).
- Indonesian-first UI copy and date/time conventions with clean extensibility for additional languages.
