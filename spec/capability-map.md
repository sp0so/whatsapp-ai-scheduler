# Capability Map: WhatsApp AI Scheduler

| Module id | Responsibility | Depends on |
|---|---|---|
| `identity` | Auth (Supabase), user profiles, WA OTP linking, timezone/settings | — |
| `scheduling` | Events & tasks CRUD, validation, timezone normalization, conflict check | `identity` |
| `web-ui` | Design tokens, Landing (`/`), Dashboard (`/dashboard`), Schedule (`/schedule`), Settings (`/settings`) | `identity`, `scheduling` |
| `whatsapp-ai` | Webhook idempotency, OpenAI NLP/STT, controlled tool calling, WA replies | `identity`, `scheduling` |
| `google-calendar` | OAuth 2.0, encrypted tokens, 1-way sync (Platform → Google Calendar) | `identity`, `scheduling` |
| `reminders` | BullMQ + Redis queues, reminder scheduling/cancellation, WA dispatch | `scheduling`, `whatsapp-ai`, `google-calendar` |

Build order: `identity` → `scheduling` → `web-ui` (Slice 1–2, active now) → `whatsapp-ai`, `google-calendar` → `reminders`
