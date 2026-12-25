"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { usePathname } from "next/navigation";

export default function FeedbackButton() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || pathname === "/contact" || pathname.startsWith("/admin")) return null;

  // Render at document.body level so transformed page sections cannot capture
  // position:fixed and make the dock drift while the visitor scrolls.
  return createPortal(
    <div className="feedback-dock" data-testid="feedback-dock">
      <Link className="feedback-float" href="/contact?topic=Website%20feedback" aria-label="Send website feedback">
        <MessageSquareText size={16} />
        <span>Feedback</span>
      </Link>
    </div>,
    document.body
  );
}
