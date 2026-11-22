import type { ReactNode } from "react";
import { AdminSessionProvider } from "@/components/admin-session";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminSessionProvider>{children}</AdminSessionProvider>;
}
