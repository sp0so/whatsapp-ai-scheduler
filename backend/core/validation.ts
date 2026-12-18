import { z } from "zod";

export const eventCategorySchema = z.enum([
  "work",
  "education",
  "personal",
  "health",
  "family",
  "meeting",
  "travel",
  "finance",
  "other",
]);

export const prioritySchema = z.enum(["low", "normal", "high", "urgent"]);

export const eventStatusSchema = z.enum([
  "scheduled",
  "completed",
  "cancelled",
  "postponed",
]);

export const taskStatusSchema = z.enum([
  "pending",
  "in_progress",
  "completed",
  "cancelled",
]);

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, "Judul jadwal wajib diisi").max(160),
    description: z.string().trim().max(1000).nullable().optional(),
    start_at: z.string().datetime({ offset: true, message: "Format waktu mulai tidak valid" }),
    end_at: z.string().datetime({ offset: true, message: "Format waktu selesai tidak valid" }),
    timezone: z.string().min(1).default("Asia/Jakarta"),
    is_all_day: z.boolean().default(false),
    location: z.string().trim().max(200).nullable().optional(),
    category: eventCategorySchema.default("other"),
    priority: prioritySchema.default("normal"),
    reminder_minutes: z.number().int().min(0).max(10080).default(30),
    source: z.enum(["whatsapp", "dashboard"]).default("dashboard"),
  })
  .refine(
    (data) => data.is_all_day || new Date(data.end_at) > new Date(data.start_at),
    {
      message: "Waktu selesai harus lebih akhir dari waktu mulai",
      path: ["end_at"],
    }
  );

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1).max(160).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    start_at: z.string().datetime({ offset: true }).optional(),
    end_at: z.string().datetime({ offset: true }).optional(),
    is_all_day: z.boolean().optional(),
    location: z.string().trim().max(200).nullable().optional(),
    category: eventCategorySchema.optional(),
    priority: prioritySchema.optional(),
    status: eventStatusSchema.optional(),
    reminder_minutes: z.number().int().min(0).max(10080).optional(),
  })
  .refine(
    (data) => {
      if (data.start_at && data.end_at && !data.is_all_day) {
        return new Date(data.end_at) > new Date(data.start_at);
      }
      return true;
    },
    {
      message: "Waktu selesai harus lebih akhir dari waktu mulai",
      path: ["end_at"],
    }
  );

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Judul tugas wajib diisi").max(160),
  description: z.string().trim().max(1000).nullable().optional(),
  due_at: z.string().datetime({ offset: true }).nullable().optional(),
  timezone: z.string().min(1).default("Asia/Jakarta"),
  priority: prioritySchema.default("normal"),
  category: eventCategorySchema.default("other"),
  source: z.enum(["whatsapp", "dashboard"]).default("dashboard"),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  due_at: z.string().datetime({ offset: true }).nullable().optional(),
  priority: prioritySchema.optional(),
  status: taskStatusSchema.optional(),
  category: eventCategorySchema.optional(),
});

export const updateProfileSettingsSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, "Gunakan format nomor internasional, mis. +628123456789")
    .nullable()
    .optional(),
  timezone: z.string().min(1).optional(),
  preferred_language: z.enum(["id", "en"]).optional(),
  settings: z
    .object({
      default_event_duration_minutes: z.number().int().min(15).max(480),
      default_reminder_minutes: z.number().int().min(0).max(10080),
      confirmation_mode: z.enum(["auto_high_confidence", "always_confirm"]),
      daily_agenda_enabled: z.boolean(),
      quiet_hours_start: z.string().nullable(),
      quiet_hours_end: z.string().nullable(),
    })
    .partial()
    .optional(),
});
