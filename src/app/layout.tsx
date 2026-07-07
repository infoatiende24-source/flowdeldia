import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Flujo del Día — Planifica en sintonía con la energía lunar",
  description: "Una brújula diaria para saber qué energía está disponible y cómo aprovecharla mejor. Herramienta de planificación consciente basada en la Luna.",
  keywords: ["luna", "fases lunares", "planificación", "bienestar", "productividad", "energía", "consciencia", "agenda"],
  authors: [{ name: "Flujo del Día" }],
  openGraph: {
    title: "Flujo del Día",
    description: "Planifica tu día en sintonía con la energía disponible.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#080810] text-[#f5f0e8] min-h-screen`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}