import { Bebas_Neue, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ToastContainer } from "@/components/ui/Toast";
import CustomCursor from "@/components/ui/CustomCursor";
import InstallPrompt from "@/components/ui/InstallPrompt";
import PublicLayoutWrapper from "@/components/layout/PublicLayoutWrapper";
import Providers from "@/components/Providers";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata = {
  title: "FUDO Lifting Club — Chennai's Lifting Community",
  description:
    "Immovable. Unshakeable. On Fire. Join Chennai's most disciplined lifting community. Discover sessions, register for events, and become part of the iron brotherhood.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/app-icon.jpg",
    apple: "/icons/app-icon.jpg",
  },
  openGraph: {
    title: "FUDO Lifting Club",
    description:
      "Chennai's Lifting Community — Immovable. Unshakeable. On Fire.",
    type: "website",
    locale: "en_IN",
  },
};

export const viewport = {
  themeColor: "#FF1A1A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                const origLog = console.log;
                console.log = function(...args) {
                  const msg = args.join(' ');
                  if (msg.includes('[Fast Refresh]') || msg.includes('rebuilding') || msg.includes('done in')) {
                    return;
                  }
                  origLog.apply(console, args);
                };
              }
            `,
          }}
        />
      </head>
      <body className="bg-bg-primary text-text-primary font-[family-name:var(--font-inter)] antialiased relative selection:bg-brand-red/30">
        <Providers>
          <CustomCursor />
          <InstallPrompt />
          <PublicLayoutWrapper navbar={<Navbar />} footer={<Footer />}>
            <main className="min-h-screen pt-32">{children}</main>
          </PublicLayoutWrapper>
          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
