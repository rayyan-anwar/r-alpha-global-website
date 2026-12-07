"use client";

import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { usePathname } from "next/navigation";

export default function FeedbackButton() {
  const pathname = usePathname();
  if (pathname === "/contact" || pathname.startsWith("/admin")) return null;
  return (
    <div className="feedback-dock">
      <Link className="feedback-float" href="/contact?topic=Website%20feedback" aria-label="Send website feedback">
        <MessageSquareText size={16} />
        <span>Feedback</span>
      </Link>
    </div>
  );
}
