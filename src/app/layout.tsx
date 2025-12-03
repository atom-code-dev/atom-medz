import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AtomMedz - Medical Billing System",
  description: "Modern medical billing and inventory management system for pharmacies and healthcare providers.",
  keywords: ["AtomMedz", "Medical Billing", "Pharmacy", "Inventory", "Healthcare", "Management System"],
  authors: [{ name: "AtomMedz Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "AtomMedz - Medical Billing System",
    description: "Modern medical billing and inventory management system",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AtomMedz - Medical Billing System",
    description: "Modern medical billing and inventory management system",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
