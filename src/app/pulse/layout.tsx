import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pulse Newsroom",
  description: "A live-updating editorial feed of technology, science, space, AI and cybersecurity headlines from attributed publishers.",
};

export default function SectionLayout({ children }: { children: ReactNode }) {
  return children;
}
