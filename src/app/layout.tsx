import type { Metadata } from "next";
import { Geist, Geist_Mono, Bricolage_Grotesque, Anton } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/sonner";
import { getCurrentUser } from "@/lib/data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const anton = Anton({
  variable: "--font-mega",
  subsets: ["latin"],
  weight: "400",
});

function safeMetadataBase(): URL {
  try {
    return new URL((process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").trim())
  } catch {
    return new URL("http://localhost:3000")
  }
}

export const metadata: Metadata = {
  metadataBase: safeMetadataBase(),
  title: "OreDesk | Verified B2B Mining Marketplace",
  description:
    "South Africa's first verified B2B mining commodity marketplace. Connecting verified mine operators with serious buyers.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-white">
        <Navbar initialEmail={user?.email ?? null} initialUserType={user?.userType ?? null} />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
