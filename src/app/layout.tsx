import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Alayo Woodcraft | Carpentry & Structural Woodwork",
    template: "%s | Alayo Woodcraft",
  },
  description:
    "Professional roof construction, structural woodwork, carpentry, furniture and interior finishing in Nigeria.",
  openGraph: {
    title: "Alayo Woodcraft",
    description: "Quality Woodwork. Stronger Structures. Lasting Impressions.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full" data-scroll-behavior="smooth">
      <body className="min-h-full">
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
