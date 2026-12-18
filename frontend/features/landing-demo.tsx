"use client";

import { useState } from "react";
import { CalendarCheck2, CheckCircle2, Clock, MapPin, Mic, Send } from "lucide-react";

interface DemoScenario {
  id: string;
  label: string;
  isVoice?: boolean;
  userMessage: string;
  aiReply: string;
  extracted: {
    intent: string;
    title: string;
    time: string;
    location: string;
    reminder: string;
    syncLabel: string;
  };
}

const SCENARIOS: DemoScenario[] = [
  {
    id: "meeting",
    label: "Rapat Tim",
    userMessage: "Besok jam 10 pagi jadwalkan rapat tim produk di Google Meet, ingatkan 30 menit sebelumnya.",
    aiReply: "Siap! Rapat Tim Produk dijadwalkan besok 10:00–11:00 WIB dan sudah tersinkron ke Google Calendar.",
    extracted: {
      intent: "CREATE_EVENT",
      title: "Rapat Tim Produk",
      time: "Besok, 10:00 – 11:00 WIB",
      location: "Google Meet",
      reminder: "WhatsApp 30 menit sebelum",
      syncLabel: "Tersinkron ke Google Calendar",
    },
  },
  {
    id: "voice",
    label: "Catatan Suara",
    isVoice: true,
    userMessage: "Catatan suara (0:08): \"Tolong ingatkan bayar tagihan internet hari Jumat jam tujuh malam.\"",
    aiReply: "Tugas \"Bayar tagihan internet\" dicatat untuk Jumat, 19:00 WIB dengan pengingat WhatsApp.",
    extracted: {
      intent: "CREATE_TASK",
      title: "Bayar tagihan internet",
      time: "Jumat, 19:00 WIB",
      location: "Tugas Pribadi",
      reminder: "WhatsApp saat jatuh tempo",
      syncLabel: "Tersimpan di Daftar Tugas",
    },
  },
  {
    id: "agenda",
    label: "Cek Agenda",
    userMessage: "Jadwal saya hari ini apa saja ya?",
    aiReply: "Hari ini ada 2 agenda: 09:30 Standup Tim Produk (Google Meet) dan 13:30 Konsultasi Dosen Pembimbing.",
    extracted: {
      intent: "GET_AGENDA",
      title: "Ringkasan Agenda Hari Ini",
      time: "2 Jadwal Aktif • WIB",
      location: "Google Meet & Gedung B",
      reminder: "Pengingat otomatis aktif",
      syncLabel: "Diambil dari Database & Kalender",
    },
  },
];

export function LandingDemo() {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0].id);
  const active = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0];

  return (
    <div className="rounded-[20px] border border-[#dfe3da] bg-[#f3f5f0] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe3da] pb-4">
        <div>
          <div className="text-sm font-semibold text-[#141b29]">
            Simulasi Alur WhatsApp ke Kalender
          </div>
          <div className="text-xs text-[#4b5563]">
            Contoh interaksi ilustratif — pilih skenario untuk melihat hasil ekstraksi AI
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih skenario demo">
          {SCENARIOS.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={`min-h-[36px] rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-[#141b29] text-[#fcfcfa]"
                    : "border border-[#dfe3da] bg-[#fcfcfa] text-[#374151] hover:bg-[#e8ece3]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* WhatsApp Chat Side */}
        <div className="flex flex-col justify-between rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#eef0eb] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0b7d4a]" aria-hidden="true" />
                <span className="text-xs font-semibold text-[#141b29]">
                  WhatsApp Business Assistant
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#4b5563]">Asia/Jakarta</span>
            </div>

            <div className="ml-auto max-w-[90%] rounded-[14px] border border-[#dfe3da] bg-[#f3f5f0] px-3.5 py-2.5 text-sm text-[#141b29]">
              {active.isVoice && (
                <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#ffedd5] px-2 py-0.5 text-[11px] font-medium text-[#c2410c]">
                  <Mic className="h-3 w-3" aria-hidden="true" />
                  Voice Note
                </div>
              )}
              <p className="leading-relaxed">{active.userMessage}</p>
            </div>

            <div className="mr-auto max-w-[92%] rounded-[14px] border border-[#bbf7d0] bg-[#dcfce7] px-3.5 py-2.5 text-sm text-[#07472b]">
              <p className="leading-relaxed font-medium">{active.aiReply}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-[10px] border border-[#dfe3da] bg-[#f3f5f0] px-3 py-2 text-xs text-[#4b5563]">
            <span>Kirim teks atau catatan suara...</span>
            <Send className="h-3.5 w-3.5 text-[#0b7d4a]" aria-hidden="true" />
          </div>
        </div>

        {/* Structured Extraction & Calendar Card Side */}
        <div className="flex flex-col justify-between rounded-[14px] border border-[#bfdbfe] bg-[#dbeafe]/45 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#dbeafe] px-2.5 py-0.5 text-xs font-medium text-[#1d4ed8]">
                <CalendarCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                {active.extracted.syncLabel}
              </span>
              <span className="font-mono text-[11px] font-medium text-[#1e3a8a]">
                {active.extracted.intent}
              </span>
            </div>

            <h3 className="mt-3 font-display text-lg font-bold text-[#141b29]">
              {active.extracted.title}
            </h3>

            <dl className="mt-3 space-y-2 text-sm text-[#1e293b]">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#2563eb]" aria-hidden="true" />
                <dd className="tabular-nums font-medium">{active.extracted.time}</dd>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#ea580c]" aria-hidden="true" />
                <dd>{active.extracted.location}</dd>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0b7d4a]" aria-hidden="true" />
                <dd>{active.extracted.reminder}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] px-3 py-2 text-xs text-[#4b5563]">
            Tervalidasi backend sebelum disimpan • Terisolasi per pengguna (RLS)
          </div>
        </div>
      </div>
    </div>
  );
}
