import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "AI Image Editor — Studio",
  description: "Premium AI image-to-image editing studio.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full bg-background text-main-text antialiased selection:bg-primary selection:text-white">
        {children}
      </body>
    </html>
  );
}
