import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const figtree = Figtree({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "WhatsApp AI Scheduler — Kelola Jadwal Cukup Lewat Chat",
  description:
    "Asisten penjadwalan AI via WhatsApp yang mengubah pesan teks dan catatan suara menjadi jadwal Google Calendar dan tugas terstruktur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${figtree.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#fcfcfa] text-[#141b29] font-sans selection:bg-[#dcfce7] selection:text-[#0b7d4a]">
        {children}
      </body>
    </html>
  );
}
