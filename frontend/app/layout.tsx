import type { Metadata } from "next";
import DisclaimerBanner from "@/components/DisclaimerBanner";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "VetSense",
  description:
    "Describe your pet's symptoms and get a triage urgency level, with a clear reminder that only a vet can diagnose.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <div className="container">
          <DisclaimerBanner />
        </div>
        <main className="container">{children}</main>
        <footer className="site-footer container">
          VetSense gives general guidance and does not replace a veterinarian.
        </footer>
      </body>
    </html>
  );
}
