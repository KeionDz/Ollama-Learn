import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Blobs } from "@/components/layout/Blobs";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Ollama Academy — Self-Hosting AI on Proxmox",
  description:
    "An interactive, beginner-to-advanced course on installing, configuring, and shipping self-hosted AI with Ollama on Proxmox VE.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      {/* Fonts are imported in globals.css and gracefully fall back to the
          system font stack when offline. */}
      <body className="min-h-screen antialiased">
        <Providers>
          <Blobs />
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}
