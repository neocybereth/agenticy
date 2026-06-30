import type { Metadata } from "next";
import {
  Archivo_Black,
  DM_Sans,
  DM_Serif_Display,
  Inter,
} from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Agenticy | Custom Agentic AI Experiences",
  description:
    "Custom-built agentic AI experiences, voice agents, and operational workflows for VC firms, local businesses, and financial providers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${dmSerif.variable} ${inter.variable} ${archivoBlack.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
