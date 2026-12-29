import type { Metadata } from "next";
import { PlayerProvider } from "../components/Player";
import { description, indexable, site, title } from "../data/site";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/unbounded/index.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: site,
  title, description,
  icons: { icon: "/akyyes-logo.webp" },
  robots: { index: indexable, follow: indexable },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {/* Hide the neutral background of the supplied logo without changing its original file. */}
        <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
          <defs>
            <filter id="tomate" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 -8 0 2.4" />
            </filter>
          </defs>
        </svg>
        <PlayerProvider>{children}</PlayerProvider>
      </body>
    </html>
  );
}
