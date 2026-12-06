import type { Metadata, Viewport } from "next";
import "./globals.css";
import { invitation } from "@/content/invitation";

export const metadata: Metadata = {
  title: `${invitation.couple.partner1} & ${invitation.couple.partner2} — Wedding Invitation`,
  description: `Join us to celebrate our wedding on ${invitation.dateDisplay}.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F2E8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
