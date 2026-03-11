import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SportOracle AI — Sports Prediction Agent",
  description:
    "AI-powered sports prediction agent that analyzes hundreds of sources in real-time to predict game outcomes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
