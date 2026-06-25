import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Auris Walk-Around Check",
  description: "Daily HGV Walk-Around Check application for UK and IE compliance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={cn(inter.className, "min-h-screen bg-background antialiased selection:bg-primary selection:text-primary-foreground")}>
        <div className="relative flex min-h-screen flex-col">
          <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 max-w-screen-2xl items-center px-4">
              <div className="mr-4 flex">
                <Link className="mr-6 flex items-center space-x-2" href="/">
                  <span className="font-bold sm:inline-block">
                    Auris HGV Checks
                  </span>
                </Link>
              </div>
            </div>
          </header>
          <main className="flex-1 pb-24 md:pb-8 pt-4 px-4 container mx-auto max-w-3xl">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
