import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { DirectionProvider } from "@/components/ui/direction";
import { direction, locale, translate } from "@/i18n";
import "./globals.css";

const fontSans = localFont({
  src: "./fonts/vazirmatn/Vazirmatn.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Developer Tracker",
  description: translate("taskAndProjectSummary"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang={locale}
      dir={direction}
      suppressHydrationWarning
      className={`${fontSans.variable} ${geistMono.variable} dark h-full antialiased`}
      style={{ colorScheme: "dark" }}
    >
      <body className="min-h-full flex flex-col ">
        <div>
          <DirectionProvider direction={direction}>{children}</DirectionProvider>
        </div>
      </body>
    </html>
  );
}
