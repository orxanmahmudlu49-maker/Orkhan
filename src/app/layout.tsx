import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Azersun Portal",
  description: "Azersun daxili performans idarəetmə sistemi",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="az" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
