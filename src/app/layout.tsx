import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

const description = "MSc Cybersecurity student in London with CompTIA Security+, looking for a first SOC analyst job. Microsoft Sentinel, Splunk and Wazuh labs.";
export const metadata: Metadata = {
  metadataBase: new URL("https://rajul97.github.io"),
  title: "Rajul Gupta, junior SOC analyst",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Rajul Gupta", description, type: "website", url: "/", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
