import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://tharaka-portfolio.pages.dev"),
  title: "Tharaka Viraj Chathuranga | Security, AI & Systems",
  description:
    "Portfolio of Tharaka Viraj Chathuranga — ethical hacking labs, full-stack AI applications, hardware diagnostics, embedded systems, and local AI automation.",
  keywords: [
    "Tharaka Viraj",
    "Cybersecurity",
    "Ethical Hacking",
    "Full-Stack AI",
    "Python FastAPI",
    "Hardware Engineering",
    "Ollama",
    "Sri Lanka"
  ],
  openGraph: {
    type: "website",
    url: "https://tharaka-portfolio.pages.dev/",
    title: "Tharaka Viraj | Security · AI · Systems",
    description:
      "Independent builder working across security engineering, AI software, hardware systems, and local AI."
  },
  twitter: {
    card: "summary_large_image",
    title: "Tharaka Viraj | Security · AI · Systems",
    description:
      "Security engineering, full-stack AI, hardware diagnostics, and local AI automation."
  },
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#070b12" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
