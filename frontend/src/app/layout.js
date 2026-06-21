import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import ParticleBackground from "@/components/ParticleBackground";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "LeXora AI — Your Personal Legal Care Companion",
  description:
    "AI-powered legal intelligence for Sri Lankan businesses. Multi-agent RAG system for compliance, contracts, registration, startup validation, and AoA generation.",
  keywords: "Sri Lanka legal AI, business compliance, contract generator, company registration, articles of association",
  openGraph: {
    title: "LeXora AI",
    description: "Your Personal Legal Care Companion for Sri Lankan Businesses",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <ParticleBackground />
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
