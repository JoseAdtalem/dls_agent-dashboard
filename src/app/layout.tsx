import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Polished Portfolio Template",
  description: "A stylish, filterable item showcase built with Next.js."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
