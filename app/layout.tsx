import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SplashLoader } from "@/components/shared/SplashLoader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "South Quality Cane Furniture | Handcrafted Cane & Bamboo Furniture",
    template: "%s | South Quality Cane Furniture",
  },
  description:
    "Handcrafted cane and bamboo furniture from Tamil Nadu. Sofa sets, swings, easy chairs, cradles, and more. Doorstep delivery across South India.",
  keywords: [
    "cane furniture",
    "bamboo furniture",
    "handmade furniture",
    "cane sofa",
    "cane swing",
    "jhula",
    "easy chair",
    "baby cradle",
    "Tamil Nadu furniture",
    "Mayiladuthurai",
    "South India furniture",
  ],
  authors: [{ name: "South Quality Cane Furniture" }],
  creator: "South Quality Cane Furniture",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "South Quality Cane Furniture",
    title: "South Quality Cane Furniture | Handcrafted Cane & Bamboo Furniture",
    description:
      "Handcrafted cane and bamboo furniture from Tamil Nadu. Doorstep delivery across South India.",
  },
  twitter: {
    card: "summary_large_image",
    title: "South Quality Cane Furniture",
    description: "Handcrafted cane and bamboo furniture from Tamil Nadu.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body bg-[#F8F3EB] text-[#25251F] antialiased">
        <SplashLoader />
        {children}
      </body>
    </html>
  );
}
