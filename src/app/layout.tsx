import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const inter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var d=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var theme=(t==='light'||t==='dark')?t:d;var r=document.documentElement;r.setAttribute('data-theme',theme);r.style.colorScheme=theme;var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content',theme==='dark'?'#0A0A0C':'#F5F5F7');}}catch(e){}})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Om Jadhav | Full Stack Developer",
    template: "%s | Om Jadhav",
  },
  description:
    "Portfolio of Om Ashok Jadhav — B.E. Information Technology student in Maharashtra, India building full-stack web apps, codebase analysis tools, and AI systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="theme-color" content="#F5F5F7" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="relative min-h-[100svh] bg-bg font-sans text-text selection:bg-accent-soft selection:text-accent-ink">
        {/* Three fixed, heavily blurred color blobs for glass refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
        >
          <div
            className="absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full blur-[110px]"
            style={{ background: "var(--blob-rose)" }}
          />
          <div
            className="absolute top-[28%] -right-24 h-[440px] w-[440px] rounded-full blur-[120px]"
            style={{ background: "var(--blob-violet)" }}
          />
          <div
            className="absolute -bottom-32 left-[22%] h-[460px] w-[520px] rounded-full blur-[120px]"
            style={{ background: "var(--blob-blue)" }}
          />
        </div>

        {/* Faint dotted grid fading smoothly at edges */}
        <div
          aria-hidden="true"
          className="bg-workspace-grid pointer-events-none fixed inset-0 -z-10"
        />

        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
