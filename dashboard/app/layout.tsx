import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "Job Pipeline AI Dashboard",
  description: "Local dashboard for the Job Pipeline AI output."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        <div className="flex min-h-screen flex-col md:flex-row">
          <Nav />
          <main className="flex-1 overflow-x-hidden p-5 md:p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
