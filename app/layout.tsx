import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NomadOS — The Operating System for Global Citizens",
  description: "AI-powered relocation and lifestyle management for digital nomads.",
};

import { UserProvider } from "@/lib/context/UserContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Inter:wght@300;400;600&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
