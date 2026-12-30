import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FileSure Company Search — Indian Company & CIN Lookup",
  description:
    "Search Indian companies by registered name, former name, or 21-character CIN with typo tolerance, state and status filters, and instant disambiguation.",
  openGraph: {
    title: "FileSure Company Search",
    description:
      "Fast, typo-tolerant Indian company search built for CAs, corporate lawyers, and business owners.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f2544",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
