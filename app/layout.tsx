import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PharmaStock",
  description: "Simple pharmacy inventory management.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          disableTransitionOnChange
        >
          <TooltipProvider>
            {children}
            <div className="fixed bottom-4 left-16 md:left-4 z-50 pointer-events-none md:translate-x-0 bg-white/80 md:bg-transparent backdrop-blur-md md:backdrop-blur-none px-3 py-1.5 md:p-0 rounded-full md:rounded-none border border-slate-200 md:border-none shadow-sm md:shadow-none">
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wide whitespace-nowrap">
                design and devoloped by <span className="text-primary font-bold">Meraaj Taj</span>
              </p>
            </div>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
