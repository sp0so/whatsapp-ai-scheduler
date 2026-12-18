"use client";

import { useEffect, useState } from "react";
import { CalendarCheck2, Check, MessageSquareText, Save } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import type { UserProfile } from "@backend/types";

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [waNumber, setWaNumber] = useState("");
  const [timezone, setTimezone] = useState("Asia/Jakarta");
  const [language, setLanguage] = useState<"id" | "en">("id");
  const [duration, setDuration] = useState(60);
  const [reminderMinutes, setReminderMinutes] = useState(30);
  const [confirmationMode, setConfirmationMode] = useState<"auto_high_confidence" | "always_confirm">(
    "auto_high_confidence"
  );
  const [dailyAgenda, setDailyAgenda] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((json) => {
        if (!json.success || !json.data) return;
        const p: UserProfile = json.data;
        setProfile(p);
        setFullName(p.full_name);
        setWaNumber(p.whatsapp_number ?? "");
        setTimezone(p.timezone);
        setLanguage(p.preferred_language);
        setDuration(p.settings.default_event_duration_minutes);
        setReminderMinutes(p.settings.default_reminder_minutes);
        setConfirmationMode(p.settings.confirmation_mode);
        setDailyAgenda(p.settings.daily_agenda_enabled);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName,
        whatsapp_number: waNumber.trim() ? waNumber.trim() : null,
        timezone,
        preferred_language: language,
        settings: {
          default_event_duration_minutes: Number(duration),
          default_reminder_minutes: Number(reminderMinutes),
          confirmation_mode: confirmationMode,
          daily_agenda_enabled: dailyAgenda,
        },
      }),
    });
    const json = await res.json();
    if (!json.success) {
      setStatusMsg({ ok: false, text: json.message });
      return;
    }
    setProfile(json.data);
    setStatusMsg({ ok: true, text: "Pengaturan akun dan preferensi berhasil disimpan." });
  }

  return (
    <AppShell
      title="Pengaturan & Integrasi"
      subtitle="Atur identitas WhatsApp, timezone, durasi default, dan koneksi Google Calendar."
    >
      {statusMsg && (
        <div
          role="status"
          className={`mb-5 flex items-center gap-2 rounded-[10px] border px-4 py-3 text-sm font-medium ${
            statusMsg.ok
              ? "border-[#bbf7d0] bg-[#dcfce7] text-[#0b7d4a]"
              : "border-[#fecaca] bg-[#fee2e2] text-[#dc2626]"
          }`}
        >
          {statusMsg.ok && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-6 lg:col-span-7"
        >
          <h2 className="font-display text-xl font-bold text-[#141b29]">
            Profil & Preferensi Penjadwalan
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className="block text-xs font-medium text-[#374151]">
                Nama Lengkap
              </label>
              <input
                id="full-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="wa-num" className="block text-xs font-medium text-[#374151]">
                Nomor WhatsApp (E.164)
              </label>
              <input
                id="wa-num"
                value={waNumber}
                onChange={(e) => setWaNumber(e.target.value)}
                placeholder="+6281234567890"
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="timezone" className="block text-xs font-medium text-[#374151]">
                Timezone
              </label>
              <select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
              >
                <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>

            <div>
              <label htmlFor="lang" className="block text-xs font-medium text-[#374151]">
                Bahasa Asisten
              </label>
              <select
                id="lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as "id" | "en")}
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
              >
                <option value="id">Bahasa Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dur" className="block text-xs font-medium text-[#374151]">
                Durasi Default Event (menit)
              </label>
              <input
                id="dur"
                type="number"
                min={15}
                max={480}
                step={15}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="rem" className="block text-xs font-medium text-[#374151]">
                Pengingat Default (menit sebelum)
              </label>
              <input
                id="rem"
                type="number"
                min={0}
                max={10080}
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(Number(e.target.value))}
                className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="conf-mode" className="block text-xs font-medium text-[#374151]">
              Kebijakan Konfirmasi AI
            </label>
            <select
              id="conf-mode"
              value={confirmationMode}
              onChange={(e) =>
                setConfirmationMode(
                  e.target.value as "auto_high_confidence" | "always_confirm"
                )
              }
              className="mt-1 h-[42px] w-full rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 text-sm"
            >
              <option value="auto_high_confidence">
                Otomatis simpan jika yakin; konfirmasi jika ambigu/hapus
              </option>
              <option value="always_confirm">
                Selalu minta konfirmasi WhatsApp sebelum menyimpan
              </option>
            </select>
          </div>

          <label className="flex items-center gap-3 rounded-[10px] border border-[#dfe3da] bg-[#f3f5f0] p-3.5 text-sm">
            <input
              type="checkbox"
              checked={dailyAgenda}
              onChange={(e) => setDailyAgenda(e.target.checked)}
              className="h-4 w-4 accent-[#0b7d4a]"
            />
            <span>Kirim ringkasan agenda harian otomatis setiap pagi via WhatsApp</span>
          </label>

          <button
            type="submit"
            className="inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-[#0b7d4a] px-5 text-sm font-medium text-[#fcfcfa] hover:bg-[#09663c]"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Simpan Pengaturan
          </button>
        </form>

        {/* Integration Status Cards */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-[14px] border border-[#bbf7d0] bg-[#dcfce7]/50 p-5">
            <div className="flex items-center gap-2.5 text-[#0b7d4a]">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141b29]">
                WhatsApp Business Cloud
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#374151]">
              Status:{" "}
              <strong className="text-[#0b7d4a]">
                {profile?.whatsapp_verified ? "Terverifikasi" : "Menunggu Verifikasi"}
              </strong>
            </p>
            <p className="mt-1 text-xs text-[#4b5563]">
              Endpoint webhook & AI parser siap diaktifkan pada Slice 3 setelah token Meta &
              Gemini AI diisi di <code className="font-mono">.env.local</code>.
            </p>
          </div>

          <div className="rounded-[14px] border border-[#bfdbfe] bg-[#dbeafe]/50 p-5">
            <div className="flex items-center gap-2.5 text-[#2563eb]">
              <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141b29]">
                Google Calendar (1-Way Sync)
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#374151]">
              Akun:{" "}
              <strong className="text-[#1d4ed8]">
                {profile?.google_email ?? "Belum terhubung"}
              </strong>
            </p>
            <p className="mt-1 text-xs text-[#4b5563]">
              Sinkronisasi satu arah (Platform → Google Calendar) memastikan jadwal tetap
              muncul di aplikasi kalender bawaan HP Anda.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
