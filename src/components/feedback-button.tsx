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
    <div className="feedback-dock" data-testid="feedback-dock" style={{ position: "static", pointerEvents: "none" }}>
      <Link className="feedback-float" href="/contact?topic=Website%20feedback" aria-label="Send website feedback" data-testid="feedback-fixed-button" style={{ position: "fixed", right: "max(14px, env(safe-area-inset-right))", bottom: "max(14px, env(safe-area-inset-bottom))", left: "auto", top: "auto", zIndex: 2147483000, pointerEvents: "auto", transform: "none" }}>
        <MessageSquareText size={16} />
        <span>Feedback</span>
      </Link>
    </div>,
    document.body
  );
}
