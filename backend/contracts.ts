export type {
  ApiResponse,
  EventCategory,
  EventStatus,
  Priority,
  ScheduleEvent,
  ScheduleTask,
  SyncStatus,
  TaskStatus,
  UserProfile,
  UserSettings,
} from "./types";

import type { ScheduleEvent, ScheduleTask, UserProfile, UserSettings } from "./types";

export interface SchedulerServiceContract {
  getProfile(): UserProfile;
  updateProfile(
    patch: Partial<Omit<UserProfile, "settings">> & { settings?: Partial<UserSettings> }
  ): UserProfile;
  listEvents(filters?: { status?: string; category?: string; search?: string }): ScheduleEvent[];
  createEvent(
    input: Omit<
      ScheduleEvent,
      "id" | "user_id" | "status" | "sync_status" | "created_at" | "updated_at" | "deleted_at"
    >
  ): { event: ScheduleEvent; conflicts: ScheduleEvent[] };
  updateEvent(id: string, patch: Partial<ScheduleEvent>): ScheduleEvent | null;
  deleteEvent(id: string): boolean;
  listTasks(filters?: { status?: string; priority?: string }): ScheduleTask[];
  createTask(
    input: Omit<
      ScheduleTask,
      "id" | "user_id" | "status" | "completed_at" | "created_at" | "updated_at" | "deleted_at"
    >
  ): ScheduleTask;
  updateTask(id: string, patch: Partial<ScheduleTask>): ScheduleTask | null;
  deleteTask(id: string): boolean;
}
