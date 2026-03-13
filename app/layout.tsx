import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ear Trainer",
  description: "Train your musical ear — identify notes, intervals, and chords",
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
