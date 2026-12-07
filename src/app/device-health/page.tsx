import type { Metadata } from "next";
import DeviceHealthDashboard from "@/components/device-health-dashboard";
import "./device-health.css";

export const metadata: Metadata = {
  title: "Device Health Monitor",
  description: "Browser-based device and connection diagnostics from R-Alpha.",
  robots: { index: false, follow: false },
};

export default function DeviceHealthPage() {
  return <DeviceHealthDashboard />;
}
