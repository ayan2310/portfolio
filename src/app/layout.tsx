import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: true,
  variable: "--font-bricolage",
});

const SITE_URL = "https://ayan.lpuehringer.dev";
const DESCRIPTION =
  "19 · studying IT at HTL Leonding. Full-stack web apps, developer tools and games. Looking for a software dev internship, summer 2027.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Muhammad Ayan · ayan2310",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  authors: [{ name: "Muhammad Ayan", url: "https://github.com/ayan2310" }],
  openGraph: {
    type: "profile",
    url: "/",
    siteName: "Muhammad Ayan",
    title: "Muhammad Ayan",
    description: DESCRIPTION,
    locale: "en",
    firstName: "Muhammad",
    lastName: "Ayan",
    username: "ayan2310",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muhammad Ayan",
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#eceff4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={bricolage.variable}>
      <body className="bg-canvas font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
