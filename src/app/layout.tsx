import type { Metadata, Viewport } from "next";
import "./globals.css";
import ClientSW from "./sw-register";

export const metadata: Metadata = {
  title: "Loan Calculator",
  description: "Mobile-first loan repayment calculator",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClientSW />
        {children}
      </body>
    </html>
  );
}