import type { Metadata } from "next";
import "./globals.css";
import { colorModeScript } from "./color-mode";

export const metadata: Metadata = {
  title: "Finance OS",
  description: "Private personal finance, investment and trading journal.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorModeScript }} />
      </head>
      <body className="bg-surface">
        <div className="isolate">{children}</div>
      </body>
    </html>
  );
}
