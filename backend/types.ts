export type EventCategory =
  | "work"
  | "education"
  | "personal"
  | "health"
  | "family"
  | "meeting"
  | "travel"
  | "finance"
  | "other";

export type Priority = "low" | "normal" | "high" | "urgent";

export type EventStatus = "scheduled" | "completed" | "cancelled" | "postponed";

export type TaskStatus = "pending" | "in_progress" | "completed" | "cancelled";

export type SyncStatus = "not_synced" | "pending" | "synced" | "failed";

export interface UserSettings {
  default_event_duration_minutes: number;
  default_reminder_minutes: number;
  confirmation_mode: "auto_high_confidence" | "always_confirm";
  daily_agenda_enabled: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  whatsapp_number: string | null;
  whatsapp_verified: boolean;
  timezone: string;
  preferred_language: "id" | "en";
  google_connected: boolean;
  google_email: string | null;
  last_sync_at: string | null;
  settings: UserSettings;
}

export interface ScheduleEvent {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string;
  timezone: string;
  is_all_day: boolean;
  location: string | null;
  category: EventCategory;
  priority: Priority;
  status: EventStatus;
  reminder_minutes: number;
  sync_status: SyncStatus;
  source: "whatsapp" | "dashboard";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ScheduleTask {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_at: string | null;
  timezone: string;
  priority: Priority;
  status: TaskStatus;
  category: EventCategory;
  source: "whatsapp" | "dashboard";
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  message: string;
  error: { code: string; details?: string } | null;
}
