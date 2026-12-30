import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AutomatorProvider } from "@/context/automator-context";
import { AuroraBackdrop } from "@/components/layout/AuroraBackdrop";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "JobPulse — Daily LinkedIn Job & Interview Auto-Poster",
  description:
    "Aggregate daily job openings and confirmed interview dates across LinkedIn, Internshala, Naukri, and Direct ATS boards, and auto-publish clean digests to LinkedIn.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="relative min-h-full bg-[var(--bg)] text-[var(--text-primary)] selection:bg-[#38BDF8]/25 selection:text-[#EEF4FF]">
        <AuroraBackdrop />
        <div className="relative z-10 min-h-full">
          <AutomatorProvider>{children}</AutomatorProvider>
        </div>
      </body>
    </html>
  );
}
