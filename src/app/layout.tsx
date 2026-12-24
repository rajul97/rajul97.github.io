import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

const description = "Rajul Gupta: junior SOC analyst candidate in London. CompTIA Security+, MSc Cybersecurity and Digital Forensics student, lab projects.";
export const metadata: Metadata = {
  metadataBase: new URL("https://rajul97.github.io"),
  title: "Rajul Gupta | Junior SOC Analyst candidate, London",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Rajul Gupta", description, type: "website", url: "/" },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#0a1222" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
