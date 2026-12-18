"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarDays,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Settings,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/schedule", label: "Jadwal & Tugas", icon: CalendarDays },
  { href: "/settings", label: "Pengaturan", icon: Settings },
  { href: "/", label: "Beranda Publik", icon: Home },
];

export function BrandMark() {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#0b7d4a] text-[#fcfcfa]">
      <MessageSquareText className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

export function AppShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fcfcfa] text-[#141b29] lg:flex">
      {/* Desktop Rail */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-[#dfe3da] bg-[#f3f5f0] p-5">
        <div>
          <Link href="/" className="flex items-center gap-3 rounded-[10px] p-1">
            <BrandMark />
            <div className="min-w-0">
              <div className="font-display text-base font-bold leading-tight text-[#141b29]">
                WA Scheduler
              </div>
              <div className="text-xs text-[#4b5563]">Asisten Jadwal AI</div>
            </div>
          </Link>

          <nav aria-label="Navigasi utama" className="mt-7 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#dcfce7] text-[#0b7d4a] border border-[#bbf7d0]"
                      : "text-[#374151] hover:bg-[#e8ece3] hover:text-[#141b29]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="rounded-[12px] border border-[#dfe3da] bg-[#fcfcfa] p-3.5 text-xs text-[#4b5563]">
          <div className="font-semibold text-[#141b29]">Mode Kerja Lokal</div>
          <p className="mt-1 leading-relaxed">
            Data tersimpan di sesi server lokal hingga kredensial Supabase di{" "}
            <code className="font-mono text-[11px] text-[#0b7d4a]">.env.local</code>{" "}
            diisi.
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-[#dfe3da] bg-[#f3f5f0] px-4 py-3 lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-display text-base font-bold text-[#141b29]">
            WA Scheduler
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#dfe3da] bg-[#fcfcfa] text-[#141b29]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-b border-[#dfe3da] bg-[#f3f5f0] px-4 py-3 lg:hidden"
        >
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-[#dcfce7] text-[#0b7d4a]"
                      : "text-[#374151] hover:bg-[#e8ece3]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Main Workspace */}
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-6 flex flex-col gap-4 border-b border-[#dfe3da] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#141b29] sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#4b5563]">{subtitle}</p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
