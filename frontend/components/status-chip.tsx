import type { Priority, SyncStatus } from "@backend/types";

const SYNC_STYLES: Record<SyncStatus, { label: string; cls: string }> = {
  synced: {
    label: "Tersinkron Google",
    cls: "bg-[#dbeafe] text-[#1d4ed8] border border-[#bfdbfe]",
  },
  pending: {
    label: "Menunggu Sync",
    cls: "bg-[#fef3c7] text-[#b45309] border border-[#fde68a]",
  },
  failed: {
    label: "Gagal Sync",
    cls: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
  },
  not_synced: {
    label: "Lokal Saja",
    cls: "bg-[#f3f5f0] text-[#4b5563] border border-[#dfe3da]",
  },
};

const PRIORITY_STYLES: Record<Priority, { label: string; cls: string }> = {
  urgent: {
    label: "Mendesak",
    cls: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
  },
  high: {
    label: "Tinggi",
    cls: "bg-[#ffedd5] text-[#c2410c] border border-[#fed7aa]",
  },
  normal: {
    label: "Normal",
    cls: "bg-[#f3f5f0] text-[#374151] border border-[#dfe3da]",
  },
  low: {
    label: "Rendah",
    cls: "bg-[#f3f5f0] text-[#4b5563] border border-[#dfe3da]",
  },
};

export function SyncChip({ status }: { status: SyncStatus }) {
  const item = SYNC_STYLES[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${item.cls}`}
    >
      {item.label}
    </span>
  );
}

export function PriorityChip({ priority }: { priority: Priority }) {
  const item = PRIORITY_STYLES[priority];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${item.cls}`}
    >
      {item.label}
    </span>
  );
}

export function SourceChip({ source }: { source: "whatsapp" | "dashboard" }) {
  if (source === "whatsapp") {
    return (
      <span className="inline-flex items-center rounded-full border border-[#bbf7d0] bg-[#dcfce7] px-2.5 py-0.5 text-xs font-medium text-[#0b7d4a]">
        Via WhatsApp
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#dfe3da] bg-[#f3f5f0] px-2.5 py-0.5 text-xs font-medium text-[#4b5563]">
      Via Web
    </span>
  );
}
