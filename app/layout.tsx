// app/layout.tsx
import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { nighty, inter } from "@/lib/constants";

export const metadata: Metadata = {
  title: "LexiCult - Learn Languages Through Culture",
  description:
    "Master languages through cultural immersion and AI-powered learning",
  keywords: [
    "language learning",
    "cultural immersion",
    "AI tutoring",
    "pronunciation",
  ],
  authors: [{ name: "LexiCult Team" }],
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a", // 👈 improves PWA score + mobile UI tint
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${nighty.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Live2D Core Library */}
        <script src="/live2d/live2dcubismcore.min.js" defer />
      </head>
      <body className="font-inter antialiased bg-background text-foreground">
        <ClerkProvider
          appearance={{
            elements: { rootBox: "font-inter" },
          }}
        >
          <ErrorBoundary>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
          </ErrorBoundary>
        </ClerkProvider>
      </body>
    </html>
  );
}
