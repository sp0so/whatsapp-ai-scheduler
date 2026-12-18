"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PriorityChip, SourceChip, SyncChip } from "@/components/status-chip";
import type { EventCategory, Priority, ScheduleEvent, ScheduleTask } from "@backend/types";

const CATEGORIES: { value: EventCategory; label: string }[] = [
  { value: "work", label: "Kerja" },
  { value: "meeting", label: "Rapat" },
  { value: "education", label: "Kuliah / Belajar" },
  { value: "personal", label: "Pribadi" },
  { value: "health", label: "Kesehatan" },
  { value: "finance", label: "Keuangan" },
  { value: "family", label: "Keluarga" },
  { value: "travel", label: "Perjalanan" },
  { value: "other", label: "Lainnya" },
];

function defaultDateInput(offsetHours = 1): string {
  const d = new Date(Date.now() + offsetHours * 3600_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function SchedulePage() {
  const [tab, setTab] = useState<"events" | "tasks">("events");
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [feedback, setFeedback] = useState<{ type: "ok" | "warn" | "err"; text: string } | null>(
    null
  );

  // Event form state
  const [evTitle, setEvTitle] = useState("");
  const [evStart, setEvStart] = useState("");
  const [evEnd, setEvEnd] = useState("");
  const [evLocation, setEvLocation] = useState("");
  const [evCategory, setEvCategory] = useState<EventCategory>("meeting");
  const [evPriority, setEvPriority] = useState<Priority>("normal");

  // Task form state
  const [tskTitle, setTskTitle] = useState("");
  const [tskDue, setTskDue] = useState("");
  const [tskPriority, setTskPriority] = useState<Priority>("normal");
  const [tskCategory, setTskCategory] = useState<EventCategory>("work");

  async function refresh() {
    const [evRes, tskRes] = await Promise.all([fetch("/api/events"), fetch("/api/tasks")]);
    const [evJson, tskJson] = await Promise.all([evRes.json(), tskRes.json()]);
    if (evJson.success) setEvents(evJson.data);
    if (tskJson.success) setTasks(tskJson.data);
  }

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/events"), fetch("/api/tasks")])
      .then(async ([evRes, tskRes]) => {
        const [evJson, tskJson] = await Promise.all([evRes.json(), tskRes.json()]);
        if (!active) return;
        setEvStart((prev) => prev || defaultDateInput(1));
        setEvEnd((prev) => prev || defaultDateInput(2));
        setTskDue((prev) => prev || defaultDateInput(4));
        if (evJson.success) setEvents(evJson.data);
        if (tskJson.success) setTasks(tskJson.data);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evTitle,
        start_at: new Date(evStart).toISOString(),
        end_at: new Date(evEnd).toISOString(),
        location: evLocation || null,
        category: evCategory,
        priority: evPriority,
        source: "dashboard",
      }),
    });
    const json = await res.json();
    if (!json.success) {
      setFeedback({ type: "err", text: json.message });
      return;
    }

    setEvTitle("");
    setEvLocation("");
    const conflicts: ScheduleEvent[] = json.data.conflicts ?? [];
    if (conflicts.length > 0) {
      setFeedback({
        type: "warn",
        text: `Jadwal disimpan, tetapi waktunya beririsan dengan "${conflicts[0].title}".`,
      });
    } else {
      setFeedback({ type: "ok", text: "Jadwal baru berhasil ditambahkan." });
    }
    await refresh();
  }

  async function handleDeleteEvent(id: string) {
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback({ type: "ok", text: "Jadwal dibatalkan." });
      await refresh();
    }
  }

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: tskTitle,
        due_at: tskDue ? new Date(tskDue).toISOString() : null,
        priority: tskPriority,
        category: tskCategory,
        source: "dashboard",
      }),
    });
    const json = await res.json();
    if (!json.success) {
      setFeedback({ type: "err", text: json.message });
      return;
    }
    setTskTitle("");
    setFeedback({ type: "ok", text: "Tugas baru berhasil ditambahkan." });
    await refresh();
  }

  async function toggleTask(task: ScheduleTask) {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await refresh();
  }

  async function handleDeleteTask(id: string) {
    const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  const filteredEvents = events.filter((ev) => {
    if (ev.status === "cancelled") return false;
    if (categoryFilter !== "all" && ev.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        ev.title.toLowerCase().includes(q) ||
        (ev.location?.toLowerCase().includes(q) ?? false)
      );
    }
    return true;
  });

  const filteredTasks = tasks.filter((t) => {
    if (t.status === "cancelled") return false;
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    if (search.trim()) {
      return t.title.toLowerCase().includes(search.toLowerCase());
    }
    return true;
  });

  return (
    <AppShell
      title="Jadwal & Tugas"
      subtitle="Kelola agenda kalender dan daftar tugas terpisah dengan deteksi bentrok otomatis."
      action={
        <div className="inline-flex rounded-[10px] border border-[#dfe3da] bg-[#f3f5f0] p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "events"}
            onClick={() => setTab("events")}
            className={`min-h-[36px] rounded-[8px] px-4 text-sm font-medium transition-colors ${
              tab === "events"
                ? "bg-[#0b7d4a] text-[#fcfcfa]"
                : "text-[#374151] hover:text-[#141b29]"
            }`}
          >
            Jadwal ({filteredEvents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "tasks"}
            onClick={() => setTab("tasks")}
            className={`min-h-[36px] rounded-[8px] px-4 text-sm font-medium transition-colors ${
              tab === "tasks"
                ? "bg-[#ea580c] text-[#fcfcfa]"
                : "text-[#374151] hover:text-[#141b29]"
            }`}
          >
            Tugas ({filteredTasks.length})
          </button>
        </div>
      }
    >
      {feedback && (
        <div
          role="status"
          className={`mb-5 flex items-center gap-2 rounded-[10px] border px-4 py-3 text-sm font-medium ${
            feedback.type === "ok"
              ? "border-[#bbf7d0] bg-[#dcfce7] text-[#0b7d4a]"
              : feedback.type === "warn"
              ? "border-[#fde68a] bg-[#fef3c7] text-[#b45309]"
              : "border-[#fecaca] bg-[#fee2e2] text-[#dc2626]"
          }`}
        >
          {feedback.type === "warn" && <AlertTriangle className="h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4b5563]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul jadwal, lokasi, atau tugas..."
            className="h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] pr-4 pl-10 text-sm text-[#141b29]"
          />
        </div>
        <select
          aria-label="Filter kategori"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-[42px] rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm text-[#141b29]"
        >
          <option value="all">Semua Kategori</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Creation Form */}
        <section className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-5 lg:col-span-5">
          {tab === "events" ? (
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#141b29]">
                Tambah Jadwal Baru
              </h2>
              <div>
                <label htmlFor="ev-title" className="block text-xs font-medium text-[#374151]">
                  Judul Jadwal
                </label>
                <input
                  id="ev-title"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="Contoh: Rapat Review Desain"
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ev-start" className="block text-xs font-medium text-[#374151]">
                    Mulai
                  </label>
                  <input
                    id="ev-start"
                    type="datetime-local"
                    required
                    value={evStart}
                    onChange={(e) => setEvStart(e.target.value)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="ev-end" className="block text-xs font-medium text-[#374151]">
                    Selesai
                  </label>
                  <input
                    id="ev-end"
                    type="datetime-local"
                    required
                    value={evEnd}
                    onChange={(e) => setEvEnd(e.target.value)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-xs tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ev-location" className="block text-xs font-medium text-[#374151]">
                  Lokasi / Tautan (opsional)
                </label>
                <input
                  id="ev-location"
                  value={evLocation}
                  onChange={(e) => setEvLocation(e.target.value)}
                  placeholder="Google Meet / Ruang Rapat"
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ev-cat" className="block text-xs font-medium text-[#374151]">
                    Kategori
                  </label>
                  <select
                    id="ev-cat"
                    value={evCategory}
                    onChange={(e) => setEvCategory(e.target.value as EventCategory)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ev-prio" className="block text-xs font-medium text-[#374151]">
                    Prioritas
                  </label>
                  <select
                    id="ev-prio"
                    value={evPriority}
                    onChange={(e) => setEvPriority(e.target.value as Priority)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                  >
                    <option value="low">Rendah</option>
                    <option value="normal">Normal</option>
                    <option value="high">Tinggi</option>
                    <option value="urgent">Mendesak</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#0b7d4a] px-4 text-sm font-medium text-[#fcfcfa] hover:bg-[#09663c]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Simpan Jadwal
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreateTask} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#141b29]">
                Tambah Tugas Baru
              </h2>
              <div>
                <label htmlFor="tsk-title" className="block text-xs font-medium text-[#374151]">
                  Judul Tugas
                </label>
                <input
                  id="tsk-title"
                  required
                  value={tskTitle}
                  onChange={(e) => setTskTitle(e.target.value)}
                  placeholder="Contoh: Kirim laporan mingguan"
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="tsk-due" className="block text-xs font-medium text-[#374151]">
                  Tenggat Waktu (opsional)
                </label>
                <input
                  id="tsk-due"
                  type="datetime-local"
                  value={tskDue}
                  onChange={(e) => setTskDue(e.target.value)}
                  className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-xs tabular-nums"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="tsk-cat" className="block text-xs font-medium text-[#374151]">
                    Kategori
                  </label>
                  <select
                    id="tsk-cat"
                    value={tskCategory}
                    onChange={(e) => setTskCategory(e.target.value as EventCategory)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="tsk-prio" className="block text-xs font-medium text-[#374151]">
                    Prioritas
                  </label>
                  <select
                    id="tsk-prio"
                    value={tskPriority}
                    onChange={(e) => setTskPriority(e.target.value as Priority)}
                    className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
                  >
                    <option value="low">Rendah</option>
                    <option value="normal">Normal</option>
                    <option value="high">Tinggi</option>
                    <option value="urgent">Mendesak</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#ea580c] px-4 text-sm font-medium text-[#fcfcfa] hover:bg-[#c2410c]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Simpan Tugas
              </button>
            </form>
          )}
        </section>

        {/* List Panel */}
        <section className="space-y-3 lg:col-span-7">
          {tab === "events" ? (
            filteredEvents.length === 0 ? (
              <div className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-6 text-sm text-[#4b5563]">
                Tidak ada jadwal yang cocok dengan filter saat ini.
              </div>
            ) : (
              filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="flex items-start justify-between gap-4 rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-4"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#141b29]">{ev.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4b5563]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <CalendarDays className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
                        {new Date(ev.start_at).toLocaleDateString("id-ID", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#0b7d4a]" aria-hidden="true" />
                        {new Date(ev.start_at).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}{" "}
                        –{" "}
                        {new Date(ev.end_at).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}
                      </span>
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden="true" />
                          {ev.location}
                        </span>
                      )}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <SourceChip source={ev.source} />
                      <SyncChip status={ev.sync_status} />
                      <PriorityChip priority={ev.priority} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    aria-label={`Batalkan ${ev.title}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#dfe3da] text-[#4b5563] hover:border-[#fecaca] hover:bg-[#fee2e2] hover:text-[#dc2626]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              ))
            )
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-6 text-sm text-[#4b5563]">
              Tidak ada tugas yang cocok dengan filter saat ini.
            </div>
          ) : (
            filteredTasks.map((task) => {
              const done = task.status === "completed";
              return (
                <article
                  key={task.id}
                  className="flex items-start justify-between gap-4 rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-4"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTask(task)}
                      aria-label={done ? `Buka lagi ${task.title}` : `Selesaikan ${task.title}`}
                      className="mt-0.5 shrink-0 text-[#0b7d4a]"
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 text-[#4b5563]" aria-hidden="true" />
                      )}
                    </button>
                    <div>
                      <h3
                        className={`font-semibold ${
                          done ? "line-through text-[#4b5563]" : "text-[#141b29]"
                        }`}
                      >
                        {task.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#4b5563]">
                        {task.due_at && (
                          <span className="tabular-nums">
                            Tenggat:{" "}
                            {new Date(task.due_at).toLocaleString("id-ID", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: false,
                            })}
                          </span>
                        )}
                        <SourceChip source={task.source} />
                        <PriorityChip priority={task.priority} />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={`Hapus ${task.title}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[#dfe3da] text-[#4b5563] hover:border-[#fecaca] hover:bg-[#fee2e2] hover:text-[#dc2626]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </article>
              );
            })
          )}
        </section>
      </div>
    </AppShell>
  );
}
