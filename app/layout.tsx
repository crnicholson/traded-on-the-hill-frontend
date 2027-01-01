import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"
import "./globals.css";
import "./themes.css";
import Shell from "@/components/Shell";
import { THEME_SCRIPT } from "@/lib/themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Traded on the Hill";
const description = "Search the stock trades members of Congress and their households report, with links to the source filings.";

export const metadata: Metadata = {
  metadataBase: new URL("https://tradedonthehill.crnicholson.com"),
  title,
  description,
  openGraph: { title, description, url: "/", siteName: title, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      // The theme script sets data-theme before React loads.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <p className="gov-banner">⚠ AN UNOFFICIAL WEBSITE. NOT AFFILIATED WITH ANY GOVERNMENT. ⚠ <span>Best viewed in Netscape Navigator 4.0 at 800×600. 🚧 This page is under construction since 1998. 🚧</span></p>
        <Shell>{children}</Shell>
        <Analytics />
      </body>
    </html>
  );
}
