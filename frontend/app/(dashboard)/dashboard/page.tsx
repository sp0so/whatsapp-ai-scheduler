"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Plus,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PriorityChip, SourceChip, SyncChip } from "@/components/status-chip";
import type { ScheduleEvent, ScheduleTask, UserProfile } from "@backend/types";

function formatTimeRange(startIso: string, endIso: string) {
  const fmt = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${fmt.format(new Date(startIso))} – ${fmt.format(new Date(endIso))} WIB`;
}

function formatDateLabel(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export default function DashboardPage() {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [tasks, setTasks] = useState<ScheduleTask[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/events"), fetch("/api/tasks"), fetch("/api/profile")])
      .then(async ([evRes, tskRes, profRes]) => {
        const [evJson, tskJson, profJson] = await Promise.all([
          evRes.json(),
          tskRes.json(),
          profRes.json(),
        ]);
        if (!active) return;
        setNowMs(Date.now());
        if (evJson.success) setEvents(evJson.data);
        if (tskJson.success) setTasks(tskJson.data);
        if (profJson.success) setProfile(profJson.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function toggleTaskComplete(task: ScheduleTask) {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const json = await res.json();
    if (json.success) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? json.data : t)));
    }
  }

  const startOfDay = nowMs !== null ? new Date(nowMs) : null;
  if (startOfDay) startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = nowMs !== null ? new Date(nowMs) : null;
  if (endOfDay) endOfDay.setHours(23, 59, 59, 999);

  const activeEvents = events.filter((e) => e.status !== "cancelled");
  const todayEvents =
    startOfDay && endOfDay
      ? activeEvents.filter((e) => {
          const t = new Date(e.start_at).getTime();
          return t >= startOfDay.getTime() && t <= endOfDay.getTime();
        })
      : [];
  const upcomingEvents = startOfDay
    ? activeEvents.filter((e) => new Date(e.start_at).getTime() >= startOfDay.getTime())
    : activeEvents;

  const activeTasks = tasks.filter((t) => t.status !== "cancelled");
  const pendingTasks = activeTasks.filter(
    (t) => t.status === "pending" || t.status === "in_progress"
  );
  const overdueTasks =
    nowMs !== null
      ? pendingTasks.filter((t) => t.due_at && new Date(t.due_at).getTime() < nowMs)
      : [];

  return (
    <AppShell
      title={profile ? `Halo, ${profile.full_name}` : "Ringkasan Jadwal"}
      subtitle="Pantau agenda hari ini, tenggat tugas, dan status sinkronisasi dalam satu tampilan."
      action={
        <Link
          href="/schedule"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#0b7d4a] px-4 text-sm font-medium text-[#fcfcfa] transition-colors hover:bg-[#09663c]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Kelola Jadwal & Tugas
        </Link>
      }
    >
      {/* Summary Strip */}
      <section aria-label="Ringkasan aktivitas" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[14px] border border-[#bbf7d0] bg-[#dcfce7]/60 p-4">
          <div className="text-xs font-medium text-[#07472b]">Jadwal Hari Ini</div>
          <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#0b7d4a]">
            {todayEvents.length}
          </div>
          <div className="mt-1 text-xs text-[#07472b]">Acara aktif terjadwal</div>
        </div>

        <div className="rounded-[14px] border border-[#bfdbfe] bg-[#dbeafe]/60 p-4">
          <div className="text-xs font-medium text-[#1e3a8a]">Jadwal Mendatang</div>
          <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#2563eb]">
            {upcomingEvents.length}
          </div>
          <div className="mt-1 text-xs text-[#1e3a8a]">Termasuk hari ini & pekan ini</div>
        </div>

        <div className="rounded-[14px] border border-[#fed7aa] bg-[#ffedd5]/60 p-4">
          <div className="text-xs font-medium text-[#9a3412]">Tugas Aktif</div>
          <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#ea580c]">
            {pendingTasks.length}
          </div>
          <div className="mt-1 text-xs text-[#9a3412]">Menunggu penyelesaian</div>
        </div>

        <div className="rounded-[14px] border border-[#fecaca] bg-[#fee2e2]/65 p-4">
          <div className="text-xs font-medium text-[#991b1b]">Tugas Terlambat</div>
          <div className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[#dc2626]">
            {overdueTasks.length}
          </div>
          <div className="mt-1 text-xs text-[#991b1b]">Perlu tindak lanjut segera</div>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Chronological Schedule */}
        <section className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#141b29]">
              Agenda Terdekat
            </h2>
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#0b7d4a] hover:underline"
            >
              Semua jadwal
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-6 text-sm text-[#4b5563]">
                Memuat jadwal...
              </div>
            ) : upcomingEvents.length === 0 ? (
              <div className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-6 text-sm text-[#4b5563]">
                Belum ada jadwal mendatang. Tambahkan lewat halaman Jadwal & Tugas.
              </div>
            ) : (
              upcomingEvents.slice(0, 6).map((ev) => (
                <article
                  key={ev.id}
                  className="rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-4 transition-shadow hover:shadow-[0_2px_8px_rgba(20,27,41,0.06)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[#141b29]">{ev.title}</h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4b5563]">
                        <span className="inline-flex items-center gap-1.5 tabular-nums font-medium text-[#141b29]">
                          <CalendarDays className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
                          {formatDateLabel(ev.start_at)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-[#0b7d4a]" aria-hidden="true" />
                          {formatTimeRange(ev.start_at, ev.end_at)}
                        </span>
                        {ev.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden="true" />
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <SourceChip source={ev.source} />
                      <SyncChip status={ev.sync_status} />
                      <PriorityChip priority={ev.priority} />
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        {/* Tasks & Integrations */}
        <section className="space-y-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141b29]">
              Daftar Tugas
            </h2>
            <div className="mt-4 space-y-2.5">
              {activeTasks.slice(0, 5).map((task) => {
                const done = task.status === "completed";
                const overdue =
                  !done &&
                  nowMs !== null &&
                  Boolean(task.due_at && new Date(task.due_at).getTime() < nowMs);
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(task)}
                      aria-label={
                        done
                          ? `Tandai ${task.title} belum selesai`
                          : `Tandai ${task.title} selesai`
                      }
                      className="mt-0.5 shrink-0 text-[#0b7d4a] hover:text-[#09663c]"
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 text-[#4b5563]" aria-hidden="true" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-medium ${
                          done ? "line-through text-[#4b5563]" : "text-[#141b29]"
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        {task.due_at && (
                          <span
                            className={`tabular-nums ${
                              overdue ? "font-semibold text-[#dc2626]" : "text-[#4b5563]"
                            }`}
                          >
                            {overdue && (
                              <AlertTriangle
                                className="mr-1 inline h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                            Tenggat: {formatDateLabel(task.due_at)}
                          </span>
                        )}
                        <PriorityChip priority={task.priority} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Integration Status Card */}
          <div className="rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] p-5">
            <h2 className="font-display text-lg font-bold text-[#141b29]">
              Status Integrasi
            </h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4b5563]">WhatsApp Terverifikasi</dt>
                <dd className="font-mono text-xs font-medium text-[#0b7d4a]">
                  {profile?.whatsapp_number ?? "Belum terhubung"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4b5563]">Google Calendar</dt>
                <dd className="font-medium text-[#2563eb]">
                  {profile?.google_connected
                    ? profile.google_email ?? "Terhubung"
                    : "Belum terhubung"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#4b5563]">Timezone Aktif</dt>
                <dd className="font-mono text-xs text-[#141b29]">
                  {profile?.timezone ?? "Asia/Jakarta"}
                </dd>
              </div>
            </dl>
            <div className="mt-4">
              <Link
                href="/settings"
                className="inline-flex min-h-[38px] w-full items-center justify-center rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-xs font-medium text-[#141b29] hover:bg-[#e8ece3]"
              >
                Kelola Pengaturan & Integrasi
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
