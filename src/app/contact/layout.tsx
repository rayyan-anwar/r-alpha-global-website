import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact R-Alpha",
  description: "Contact R-Alpha for general questions, project information, collaboration proposals and website feedback.",
};

export default function SectionLayout({ children }: { children: ReactNode }) {
  return children;
}
