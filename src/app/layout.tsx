import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { RedoraDemoProvider } from "@/components/providers/RedoraDemoProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { FloatingBuddyChat } from "@/components/chatbot/FloatingBuddyChat";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "./globals.css";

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
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RedoraDemoProvider>
          <ToastProvider>
            {children}
            <FloatingBuddyChat />
          </ToastProvider>
        </RedoraDemoProvider>
      </body>
    </html>
  );
}
