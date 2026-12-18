import type { SchedulerServiceContract } from "../contracts";
import type {
  ScheduleEvent,
  ScheduleTask,
  UserProfile,
} from "../types";

// shortcut: In-memory demo store used when Supabase env vars are absent; swap with Supabase queries once .env.local is configured.
const DEMO_USER_ID = "demo-user-001";

function todayAt(hour: number, minute = 0, dayOffset = 0): string {
  const now = new Date();
  const target = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + dayOffset, hour - 7, minute, 0)
  );
  return target.toISOString();
}

const seedProfile: UserProfile = {
  id: DEMO_USER_ID,
  full_name: "Raka Pratama",
  email: "raka@contoh.id",
  whatsapp_number: "+6281234567890",
  whatsapp_verified: true,
  timezone: "Asia/Jakarta",
  preferred_language: "id",
  google_connected: true,
  google_email: "raka.pratama@gmail.com",
  last_sync_at: todayAt(8, 15, 0),
  settings: {
    default_event_duration_minutes: 60,
    default_reminder_minutes: 30,
    confirmation_mode: "auto_high_confidence",
    daily_agenda_enabled: true,
    quiet_hours_start: "22:00",
    quiet_hours_end: "06:30",
  },
};

const seedEvents: ScheduleEvent[] = [
  {
    id: "evt-101",
    user_id: DEMO_USER_ID,
    title: "Standup Tim Produk",
    description: "Sinkronisasi sprint mingguan dan review backlog WhatsApp AI.",
    start_at: todayAt(9, 30, 0),
    end_at: todayAt(10, 15, 0),
    timezone: "Asia/Jakarta",
    is_all_day: false,
    location: "Google Meet",
    category: "meeting",
    priority: "normal",
    status: "scheduled",
    reminder_minutes: 15,
    sync_status: "synced",
    source: "whatsapp",
    created_at: todayAt(7, 45, -1),
    updated_at: todayAt(7, 45, -1),
    deleted_at: null,
  },
  {
    id: "evt-102",
    user_id: DEMO_USER_ID,
    title: "Konsultasi Dosen Pembimbing",
    description: "Bahas revisi bab 3 dan jadwal sidang proposal.",
    start_at: todayAt(13, 30, 0),
    end_at: todayAt(14, 30, 0),
    timezone: "Asia/Jakarta",
    is_all_day: false,
    location: "Ruang Rapat Gedung B",
    category: "education",
    priority: "high",
    status: "scheduled",
    reminder_minutes: 30,
    sync_status: "synced",
    source: "whatsapp",
    created_at: todayAt(19, 10, -1),
    updated_at: todayAt(19, 10, -1),
    deleted_at: null,
  },
  {
    id: "evt-103",
    user_id: DEMO_USER_ID,
    title: "Kontrol Dokter Gigi",
    description: "Pembersihan karang gigi rutin.",
    start_at: todayAt(16, 0, 1),
    end_at: todayAt(17, 0, 1),
    timezone: "Asia/Jakarta",
    is_all_day: false,
    location: "Klinik Senyum Sehat, Kemang",
    category: "health",
    priority: "normal",
    status: "scheduled",
    reminder_minutes: 60,
    sync_status: "pending",
    source: "dashboard",
    created_at: todayAt(10, 0, -2),
    updated_at: todayAt(10, 0, -2),
    deleted_at: null,
  },
  {
    id: "evt-104",
    user_id: DEMO_USER_ID,
    title: "Review Invoice Klien Studio",
    description: "Finalisasi termin pembayaran proyek Q4.",
    start_at: todayAt(10, 0, 2),
    end_at: todayAt(11, 0, 2),
    timezone: "Asia/Jakarta",
    is_all_day: false,
    location: null,
    category: "finance",
    priority: "urgent",
    status: "scheduled",
    reminder_minutes: 30,
    sync_status: "synced",
    source: "whatsapp",
    created_at: todayAt(14, 20, -1),
    updated_at: todayAt(14, 20, -1),
    deleted_at: null,
  },
];

const seedTasks: ScheduleTask[] = [
  {
    id: "tsk-201",
    user_id: DEMO_USER_ID,
    title: "Kirim ringkasan materi ke grup proyek",
    description: "Format PDF sebelum jam 5 sore.",
    due_at: todayAt(17, 0, 0),
    timezone: "Asia/Jakarta",
    priority: "high",
    status: "pending",
    category: "work",
    source: "whatsapp",
    completed_at: null,
    created_at: todayAt(8, 0, 0),
    updated_at: todayAt(8, 0, 0),
    deleted_at: null,
  },
  {
    id: "tsk-202",
    user_id: DEMO_USER_ID,
    title: "Bayar tagihan internet bulanan",
    description: null,
    due_at: todayAt(20, 0, -1),
    timezone: "Asia/Jakarta",
    priority: "urgent",
    status: "pending",
    category: "finance",
    source: "whatsapp",
    completed_at: null,
    created_at: todayAt(9, 0, -3),
    updated_at: todayAt(9, 0, -3),
    deleted_at: null,
  },
  {
    id: "tsk-203",
    user_id: DEMO_USER_ID,
    title: "Siapkan slide presentasi klien",
    description: "Sudah selesai direview tim.",
    due_at: todayAt(12, 0, 0),
    timezone: "Asia/Jakarta",
    priority: "normal",
    status: "completed",
    category: "work",
    source: "dashboard",
    completed_at: todayAt(11, 15, 0),
    created_at: todayAt(9, 0, -2),
    updated_at: todayAt(11, 15, 0),
    deleted_at: null,
  },
];

// Global store on globalThis so Next.js dev HMR keeps state across route calls
const globalStore = globalThis as unknown as {
  __waSchedulerStore?: {
    profile: UserProfile;
    events: ScheduleEvent[];
    tasks: ScheduleTask[];
  };
};

function getStore() {
  if (!globalStore.__waSchedulerStore) {
    globalStore.__waSchedulerStore = {
      profile: structuredClone(seedProfile),
      events: structuredClone(seedEvents),
      tasks: structuredClone(seedTasks),
    };
  }
  return globalStore.__waSchedulerStore;
}

export function detectConflicts(
  candidate: { id?: string; start_at: string; end_at: string; is_all_day?: boolean },
  existing: ScheduleEvent[]
): ScheduleEvent[] {
  if (candidate.is_all_day) return [];
  const start = new Date(candidate.start_at).getTime();
  const end = new Date(candidate.end_at).getTime();

  return existing.filter((ev) => {
    if (ev.deleted_at || ev.status === "cancelled" || ev.is_all_day) return false;
    if (candidate.id && ev.id === candidate.id) return false;
    const evStart = new Date(ev.start_at).getTime();
    const evEnd = new Date(ev.end_at).getTime();
    return start < evEnd && end > evStart;
  });
}

export function isTaskOverdue(task: ScheduleTask, now = new Date()): boolean {
  if (!task.due_at) return false;
  if (task.status === "completed" || task.status === "cancelled") return false;
  return new Date(task.due_at).getTime() < now.getTime();
}

export function getDashboardSummary(events: ScheduleEvent[], tasks: ScheduleTask[], now = new Date()) {
  const activeEvents = events.filter((e) => !e.deleted_at && e.status !== "cancelled");
  const activeTasks = tasks.filter((t) => !t.deleted_at && t.status !== "cancelled");

  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const todayEvents = activeEvents
    .filter((e) => {
      const t = new Date(e.start_at).getTime();
      return t >= startOfDay.getTime() && t <= endOfDay.getTime();
    })
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());

  const upcomingEvents = activeEvents
    .filter((e) => new Date(e.start_at).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());

  const pendingTasks = activeTasks.filter(
    (t) => t.status === "pending" || t.status === "in_progress"
  );
  const overdueTasks = pendingTasks.filter((t) => isTaskOverdue(t, now));

  return {
    todayCount: todayEvents.length,
    upcomingCount: upcomingEvents.length,
    pendingTasksCount: pendingTasks.length,
    overdueTasksCount: overdueTasks.length,
    todayEvents,
    upcomingEvents,
  };
}

export const schedulerService: SchedulerServiceContract = {
  getProfile(): UserProfile {
    return getStore().profile;
  },

  updateProfile(patch: Partial<Omit<UserProfile, "settings">> & { settings?: Partial<UserProfile["settings"]> }): UserProfile {
    const store = getStore();
    store.profile = {
      ...store.profile,
      ...patch,
      settings: {
        ...store.profile.settings,
        ...(patch.settings ?? {}),
      },
    };
    return store.profile;
  },

  listEvents(filters?: { status?: string; category?: string; search?: string }): ScheduleEvent[] {
    let items = getStore().events.filter((e) => !e.deleted_at);
    if (filters?.status && filters.status !== "all") {
      items = items.filter((e) => e.status === filters.status);
    }
    if (filters?.category && filters.category !== "all") {
      items = items.filter((e) => e.category === filters.category);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.location?.toLowerCase().includes(q) ?? false) ||
          (e.description?.toLowerCase().includes(q) ?? false)
      );
    }
    return items.sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  },

  createEvent(
    input: Omit<
      ScheduleEvent,
      "id" | "user_id" | "status" | "sync_status" | "created_at" | "updated_at" | "deleted_at"
    >
  ): { event: ScheduleEvent; conflicts: ScheduleEvent[] } {
    const store = getStore();
    const now = new Date().toISOString();
    const conflicts = detectConflicts(input, store.events);
    const event: ScheduleEvent = {
      ...input,
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      user_id: store.profile.id,
      status: "scheduled",
      sync_status: store.profile.google_connected ? "synced" : "not_synced",
      created_at: now,
      updated_at: now,
      deleted_at: null,
    };
    store.events.push(event);
    return { event, conflicts };
  },

  updateEvent(id: string, patch: Partial<ScheduleEvent>): ScheduleEvent | null {
    const store = getStore();
    const idx = store.events.findIndex((e) => e.id === id && !e.deleted_at);
    if (idx === -1) return null;
    store.events[idx] = {
      ...store.events[idx],
      ...patch,
      updated_at: new Date().toISOString(),
    };
    return store.events[idx];
  },

  deleteEvent(id: string): boolean {
    const store = getStore();
    const idx = store.events.findIndex((e) => e.id === id && !e.deleted_at);
    if (idx === -1) return false;
    const now = new Date().toISOString();
    store.events[idx] = {
      ...store.events[idx],
      status: "cancelled",
      deleted_at: now,
      updated_at: now,
    };
    return true;
  },

  listTasks(filters?: { status?: string; priority?: string }): ScheduleTask[] {
    let items = getStore().tasks.filter((t) => !t.deleted_at);
    if (filters?.status && filters.status !== "all") {
      items = items.filter((t) => t.status === filters.status);
    }
    if (filters?.priority && filters.priority !== "all") {
      items = items.filter((t) => t.priority === filters.priority);
    }
    return items.sort((a, b) => {
      if (a.status === "completed" && b.status !== "completed") return 1;
      if (a.status !== "completed" && b.status === "completed") return -1;
      return (a.due_at ?? "9999").localeCompare(b.due_at ?? "9999");
    });
  },

  createTask(
    input: Omit<
      ScheduleTask,
      "id" | "user_id" | "status" | "completed_at" | "created_at" | "updated_at" | "deleted_at"
    >
  ): ScheduleTask {
    const store = getStore();
    const now = new Date().toISOString();
    const task: ScheduleTask = {
      ...input,
      id: `tsk-${crypto.randomUUID().slice(0, 8)}`,
      user_id: store.profile.id,
      status: "pending",
      completed_at: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    };
    store.tasks.push(task);
    return task;
  },

  updateTask(id: string, patch: Partial<ScheduleTask>): ScheduleTask | null {
    const store = getStore();
    const idx = store.tasks.findIndex((t) => t.id === id && !t.deleted_at);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    const nextStatus = patch.status ?? store.tasks[idx].status;
    store.tasks[idx] = {
      ...store.tasks[idx],
      ...patch,
      completed_at:
        nextStatus === "completed"
          ? store.tasks[idx].completed_at ?? now
          : patch.status
          ? null
          : store.tasks[idx].completed_at,
      updated_at: now,
    };
    return store.tasks[idx];
  },

  deleteTask(id: string): boolean {
    const store = getStore();
    const idx = store.tasks.findIndex((t) => t.id === id && !t.deleted_at);
    if (idx === -1) return false;
    const now = new Date().toISOString();
    store.tasks[idx] = {
      ...store.tasks[idx],
      status: "cancelled",
      deleted_at: now,
      updated_at: now,
    };
    return true;
  },
};
