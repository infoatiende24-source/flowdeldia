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
  title: "El Reflejo · Flujo del Día | Experiencia piloto",
  description: "Observa tu día, explora tu experiencia y conserva solo lo que elijas recordar. Demostración adaptable para profesionales.",
  robots: { index: false, follow: false },
  authors: [{ name: "Toni Real" }],
  openGraph: {
    title: "El Reflejo · Flujo del Día",
    description: "Vive tu día. Comprende tu historia. Versión de prueba.",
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