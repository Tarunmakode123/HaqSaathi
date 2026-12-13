import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "HaqSaathi — Voice-First AI Welfare Guide for India",
  description:
    "Check eligible government welfare schemes in Hindi, Marathi, and English with official citations, offline SMS mode, letter explanation, and CSC handoff.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <LanguageProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-3 py-4 pb-24 sm:px-4 sm:py-6 md:pb-8">
            {children}
          </main>
          <footer className="no-print mt-8 border-t border-slate-200 bg-white py-6 pb-24 md:pb-6 text-center text-xs text-slate-500 px-4">
            <p className="font-medium text-slate-700">
              HaqSaathi — Free for Citizens • Guidance Only (Final decisions rest with Government Departments)
            </p>
            <p className="mt-1">
              Responsible AI: DPDP Act 2023 & NIST AI RMF • Never asks for Aadhaar, Bank Account, or OTP.
            </p>
          </footer>
        </LanguageProvider>
      </body>
    </html>
  );
}
