import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { APP_NAME, APP_URL } from "@/lib/config/platform";
import "./globals.css";

export const dynamic = "force-dynamic";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${APP_NAME} — Expert advice in minutes`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Book focused 15–45 minute sessions with vetted experts. Get practical advice when you need it — without retainers or long calls.",
  openGraph: {
    title: APP_NAME,
    description: "Get expert advice in minutes.",
    url: APP_URL,
    siteName: APP_NAME,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ClerkProvider>
          <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          </Providers>
        </ClerkProvider>
      </body>
    </html>
  );
}