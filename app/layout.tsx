import type { Metadata } from "next";
import { Archivo, Manrope } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Splash from "@/components/Splash";
import CustomCursor from "@/components/CustomCursor";
import { StoreProvider } from "@/components/StoreProvider";
import { AudioProvider } from "@/components/AudioProvider";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], variable: "--font-archivo" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });

export const metadata: Metadata = { title: "LUMEN", description: "Thoughtful clothing, designed to move with you. Discover new arrivals from LUMEN." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${manrope.variable} bg-ink`}>
      <body className="font-body">
        <StoreProvider>
          <AudioProvider>
            <CustomCursor />
            <Splash />
            <Navbar />
            <main>{children}</main>
            <Footer />
          </AudioProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
