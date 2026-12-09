import type { Metadata } from "next";
import "./globals.css";

// Unbranded: neutral placeholder name, no logo/favicon/developer branding.
export const metadata: Metadata = {
  title: "Marketplace",
  description: "A multi-vendor marketplace.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
