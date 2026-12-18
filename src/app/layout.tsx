import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { RedoraDemoProvider } from "@/components/providers/RedoraDemoProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "REDORA — Every Drop. A New Hope.",
    template: "%s | REDORA",
  },
  description:
    "REDORA connects blood donors with patients in need. Search donors by blood group and location, respond to donation requests, and help save lives.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFF8F7] text-[#242124] selection:bg-[#FCEAEC] selection:text-[#8F1830]">
        <RedoraDemoProvider>{children}</RedoraDemoProvider>
      </body>
    </html>
  );
}
