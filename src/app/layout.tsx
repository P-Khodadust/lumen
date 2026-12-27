import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { siteUrl } from "@/content/site";
import "./globals.css";

const mona = localFont({
  src: "../fonts/mona-sans-latin.woff2",
  weight: "200 900",
  variable: "--font-mona",
});
const wide = localFont({
  src: "../fonts/lumen-wide-latin.woff2",
  weight: "500 700",
  variable: "--font-lumen-wide",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Lumen: move the light after the shoot", template: "%s | Lumen" },
  description:
    "Lumen relights product photos you have already taken. Upload one picture, place your lamps and export every version your shop needs.",
  openGraph: { type: "website", siteName: "Lumen", url: "./" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} ${wide.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          enableColorScheme={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
