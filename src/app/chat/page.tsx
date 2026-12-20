import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BuddyStudio } from "@/components/chatbot/BuddyStudio";

export const metadata: Metadata = {
  title: "Ask Buddy — Blood Donation Guide",
  description:
    "Ask Buddy, REDORA's AI-powered blood donation guide, about donor eligibility, preparation, the donation process, and aftercare.",
};

export default function ChatPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory text-ink">
      <Navbar />
      <main className="flex-1">
        <BuddyStudio />
      </main>
      <Footer />
    </div>
  );
}
