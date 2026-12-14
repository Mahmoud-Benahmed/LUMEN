import type { Metadata } from "next";
import { Jost, Manrope } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Splash from "@/components/Splash";
import "./globals.css";

const jost = Jost({ subsets: ["latin", "latin-ext"], variable: "--font-jost" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });

export const metadata: Metadata = { title: "LUMEN", description: "Modern clothing for Europe." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jost.variable} ${manrope.variable}`}>
      <body>
        <Splash />
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
