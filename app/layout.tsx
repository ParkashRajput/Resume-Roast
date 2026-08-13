// app/layout.tsx
import type { Metadata } from "next";
import { Poppins, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import SplashGate from "@/components/SplashGate";
import ToastProvider from "@/components/ToastProvider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: {
    default: "RoastMyResume — Get roasted, get better",
    template: "%s — RoastMyResume",
  },
  description: "Get a brutally honest AI critique of your resume or LinkedIn profile.",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport = {
  themeColor: "#171512",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} ${mono.variable}`}>
      <body className="bg-ink text-paper font-body">
        <SplashGate>
          <ToastProvider>
            <Providers>
              <Header />
              {children}
            </Providers>
          </ToastProvider>
        </SplashGate>
        <Analytics />
      </body>
    </html>
  );
}