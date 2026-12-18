import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarSync,
  Check,
  MessageSquareText,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { BrandMark } from "@/components/app-shell";
import { LandingDemo } from "@/features/landing-demo";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#fcfcfa] text-[#141b29]">
      {/* Navigation */}
      <header className="border-b border-[#dfe3da] bg-[#fcfcfa]/95">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <BrandMark />
            <span className="font-display text-lg font-bold tracking-tight text-[#141b29]">
              WhatsApp AI Scheduler
            </span>
          </Link>

          <nav aria-label="Navigasi beranda" className="hidden items-center gap-6 text-sm font-medium text-[#374151] md:flex">
            <a href="#cara-kerja" className="hover:text-[#0b7d4a]">
              Cara Kerja
            </a>
            <a href="#untuk-siapa" className="hover:text-[#0b7d4a]">
              Pengguna
            </a>
            <a href="#keamanan" className="hover:text-[#0b7d4a]">
              Keamanan
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/schedule"
              className="hidden min-h-[42px] items-center rounded-[10px] border border-[#dfe3da] bg-[#f3f5f0] px-4 text-sm font-medium text-[#141b29] transition-colors hover:bg-[#e8ece3] sm:inline-flex"
            >
              Lihat Jadwal
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] bg-[#0b7d4a] px-4 text-sm font-medium text-[#fcfcfa] transition-colors hover:bg-[#09663c]"
            >
              Buka Dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-[1200px] px-4 pt-12 pb-16 sm:px-6 lg:pt-16 lg:pb-20">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#141b29] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Atur jadwal, tugas, dan pengingat cukup lewat chat WhatsApp.
            </h1>
            <p className="mt-5 max-w-[64ch] text-base leading-relaxed text-[#4b5563] sm:text-lg">
              Kirim pesan teks atau catatan suara dalam bahasa Indonesia. Asisten AI kami
              membaca maksud, tanggal, dan jamnya, menyinkronkan ke Google Calendar, lalu
              mengirim pengingat tepat waktu—didukung dashboard web untuk kontrol penuh.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[10px] bg-[#ea580c] px-5 py-2.5 text-sm font-semibold text-[#fcfcfa] transition-colors hover:bg-[#c2410c]"
              >
                Coba Dashboard Sekarang
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/settings"
                className="inline-flex min-h-[46px] items-center rounded-[10px] border border-[#dfe3da] bg-[#f3f5f0] px-5 py-2.5 text-sm font-medium text-[#141b29] transition-colors hover:bg-[#e8ece3]"
              >
                Atur Koneksi & Timezone
              </Link>
            </div>
          </div>

          <div className="mt-10">
            <LandingDemo />
          </div>
        </section>

        {/* Cara Kerja — Warna bermakna per tahap */}
        <section id="cara-kerja" className="border-t border-[#dfe3da] bg-[#f3f5f0] py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#141b29] sm:text-3xl">
              Dari pesan singkat menjadi jadwal rapi tanpa buka form berulang
            </h2>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#4b5563] sm:text-base">
              Satu layanan bisnis bersama memastikan jadwal yang dibuat lewat WhatsApp maupun
              Web Dashboard selalu sinkron dan tervalidasi.
            </p>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="rounded-[14px] border border-[#bbf7d0] bg-[#fcfcfa] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#dcfce7] text-[#0b7d4a]">
                  <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#141b29]">
                  Teks & Catatan Suara Bahasa Indonesia
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                  Pahami ekspresi waktu relatif seperti <em>besok jam 10</em>,{" "}
                  <em>Senin depan</em>, atau <em>3 hari sebelum tenggat</em> sesuai timezone
                  pengguna (default <code className="font-mono text-xs">Asia/Jakarta</code>).
                </p>
              </div>

              <div className="rounded-[14px] border border-[#bfdbfe] bg-[#fcfcfa] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#dbeafe] text-[#2563eb]">
                  <CalendarSync className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#141b29]">
                  Sinkronisasi Google Calendar
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                  Database internal menjadi sumber kebenaran utama, lalu jadwal otomatis
                  diteruskan ke Google Calendar agar ikut muncul di kalender bawaan HP Anda.
                </p>
              </div>

              <div className="rounded-[14px] border border-[#fed7aa] bg-[#fcfcfa] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#ffedd5] text-[#ea580c]">
                  <BellRing className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#141b29]">
                  Pengingat Tepat Waktu & Tugas Terpisah
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                  Membedakan acara terjadwal (event) dan daftar tugas/tenggat (task),
                  lengkap dengan pengingat WhatsApp yang otomatis dijadwal ulang saat jam
                  berubah.
                </p>
              </div>

              <div className="rounded-[14px] border border-[#fde68a] bg-[#fcfcfa] p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#fef3c7] text-[#b45309]">
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#141b29]">
                  Konfirmasi Cerdas Saat Instruksi Ambigu
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b5563]">
                  AI tidak pernah menebak tanggal secara diam-diam atau menghapus jadwal
                  tanpa konfirmasi eksplisit—menghindari bentrok dan kesalahan catat.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Untuk Siapa & Keamanan */}
        <section id="untuk-siapa" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#141b29] sm:text-3xl">
                Dirancang untuk aktivitas harian yang serba cepat
              </h2>
              <div className="mt-6 space-y-4">
                <div className="rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-5">
                  <div className="font-semibold text-[#141b29]">Mahasiswa</div>
                  <p className="mt-1 text-sm text-[#4b5563]">
                    Catat jadwal kuliah, deadline tugas, dan ujian dari grup chat tanpa
                    harus membuka aplikasi kalender satu per satu.
                  </p>
                </div>
                <div className="rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-5">
                  <div className="font-semibold text-[#141b29]">Pekerja Kantoran</div>
                  <p className="mt-1 text-sm text-[#4b5563]">
                    Buat dan geser jadwal rapat lewat chat singkat sambil tetap terhubung
                    dengan Google Calendar kantor.
                  </p>
                </div>
                <div className="rounded-[14px] border border-[#dfe3da] bg-[#fcfcfa] p-5">
                  <div className="font-semibold text-[#141b29]">
                    Freelancer & Pemilik Usaha
                  </div>
                  <p className="mt-1 text-sm text-[#4b5563]">
                    Rekam catatan suara saat di perjalanan, kelola prioritas klien, dan
                    pantau tenggat proyek dari satu dashboard.
                  </p>
                </div>
              </div>
            </div>

            <div
              id="keamanan"
              className="rounded-[20px] border border-[#dfe3da] bg-[#f3f5f0] p-6 lg:col-span-5"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#141b29] text-[#fcfcfa]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#141b29]">
                Isolasi Data & Keamanan Terukur
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#374151]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7d4a]" aria-hidden="true" />
                  <span>
                    Row Level Security (RLS) memastikan jadwal dan percakapan setiap
                    pengguna terpisah ketat.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7d4a]" aria-hidden="true" />
                  <span>
                    AI hanya memanggil fungsi backend tervalidasi—tidak pernah mendapat akses
                    langsung ke database.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0b7d4a]" aria-hidden="true" />
                  <span>
                    File audio voice note dihapus segera setelah transkripsi selesai untuk
                    menjaga privasi.
                  </span>
                </li>
              </ul>

              <div className="mt-6 pt-5 border-t border-[#dfe3da]">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#0b7d4a] px-4 text-sm font-medium text-[#fcfcfa] transition-colors hover:bg-[#09663c]"
                >
                  Masuk ke Web Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dfe3da] bg-[#f3f5f0] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 text-xs text-[#4b5563] sm:flex-row sm:items-center sm:px-6">
          <div className="font-medium text-[#141b29]">
            WhatsApp AI Scheduler — Asisten Penjadwalan & Produktivitas Pribadi
          </div>
          <div className="flex gap-5">
            <Link href="/dashboard" className="hover:text-[#0b7d4a]">
              Dashboard
            </Link>
            <Link href="/schedule" className="hover:text-[#0b7d4a]">
              Jadwal & Tugas
            </Link>
            <Link href="/settings" className="hover:text-[#0b7d4a]">
              Pengaturan
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
