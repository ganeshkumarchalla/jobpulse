import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AutomatorProvider } from "@/context/automator-context";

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
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FAFAFA] text-[#09090B] selection:bg-[#0A66C2]/15 selection:text-[#0A66C2]">
        <AutomatorProvider>{children}</AutomatorProvider>
      </body>
    </html>
  );
}
