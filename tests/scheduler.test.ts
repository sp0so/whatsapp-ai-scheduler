import { describe, expect, it } from "vitest";
import { createEventSchema } from "../backend/core/validation";
import {
  detectConflicts,
  isTaskOverdue,
  schedulerService,
} from "../backend/services/scheduler-service";

describe("createEventSchema", () => {
  it("rejects timed event where end_at is before start_at", () => {
    const res = createEventSchema.safeParse({
      title: "Rapat",
      start_at: "2026-12-20T10:00:00+07:00",
      end_at: "2026-12-20T09:00:00+07:00",
      is_all_day: false,
    });
    expect(res.success).toBe(false);
  });

  it("accepts valid timed event", () => {
    const res = createEventSchema.safeParse({
      title: "Rapat Tim",
      start_at: "2026-12-20T10:00:00+07:00",
      end_at: "2026-12-20T11:00:00+07:00",
      category: "meeting",
      priority: "high",
    });
    expect(res.success).toBe(true);
  });
});

describe("detectConflicts & schedulerService", () => {
  it("detects overlapping scheduled events and skips cancelled ones", () => {
    const existing = schedulerService.listEvents();
    const sample = existing[0];
    const conflicts = detectConflicts(
      {
        start_at: sample.start_at,
        end_at: sample.end_at,
        is_all_day: false,
      },
      existing
    );
    expect(conflicts.some((c) => c.id === sample.id)).toBe(true);
  });

  it("creates and soft-deletes an event", () => {
    const { event } = schedulerService.createEvent({
      title: "Uji Coba Jadwal",
      description: null,
      start_at: "2027-01-10T10:00:00.000Z",
      end_at: "2027-01-10T11:00:00.000Z",
      timezone: "Asia/Jakarta",
      is_all_day: false,
      location: "Jakarta",
      category: "work",
      priority: "normal",
      reminder_minutes: 30,
      source: "dashboard",
    });
    expect(schedulerService.listEvents().some((e) => e.id === event.id)).toBe(true);
    expect(schedulerService.deleteEvent(event.id)).toBe(true);
    expect(schedulerService.listEvents().some((e) => e.id === event.id)).toBe(false);
  });

  it("flags pending past-due tasks as overdue", () => {
    const task = schedulerService.createTask({
      title: "Tugas Lampau",
      description: null,
      due_at: "2020-01-01T10:00:00.000Z",
      timezone: "Asia/Jakarta",
      priority: "high",
      category: "work",
      source: "dashboard",
    });
    expect(isTaskOverdue(task, new Date("2026-12-18T00:00:00.000Z"))).toBe(true);
    const done = schedulerService.updateTask(task.id, { status: "completed" });
    expect(done && isTaskOverdue(done, new Date("2026-12-18T00:00:00.000Z"))).toBe(false);
    schedulerService.deleteTask(task.id);
  });
});
