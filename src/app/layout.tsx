import type { Metadata } from "next";
import "./globals.css";
import ScrollProvider from "@/components/providers/ScrollProvider";
import DevelopmentSplash from "@/components/ui/DevelopmentSplash";

export const metadata: Metadata = {
  title: "Sachin Prasad",
  description: "Sachin's Portfolio",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                let shouldShow = true;
                try {
                  if (window.location.pathname.startsWith('/admin')) {
                    shouldShow = false;
                  } else {
                    const visitData = localStorage.getItem("devSplashData");
                    const TEN_MINUTES = 10 * 60 * 1000;
                    if (visitData) {
                      const parsed = JSON.parse(visitData);
                      if (
                        parsed &&
                        typeof parsed.timestamp === "number" &&
                        Number.isFinite(parsed.timestamp) &&
                        Date.now() - parsed.timestamp <= TEN_MINUTES
                      ) {
                        shouldShow = false;
                      }
                    }
                  }
                } catch (e) {}
                if (shouldShow) {
                  document.documentElement.classList.add('splash-active');
                }
              })();
            `,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              /* This CSS runs instantly before the page is even parsed */
              html.splash-active,
              .splash-active body {
                overflow: hidden !important;
              }
              .splash-active #critical-splash-shield {
                display: flex !important;
                background: #111827 !important;
                visibility: visible !important;
                opacity: 1 !important;
              }
            `,
          }}
        />
      </head>
      <body>
        <ScrollProvider>
          <DevelopmentSplash />
          {children}
        </ScrollProvider>
      </body>
    </html>
  );
}