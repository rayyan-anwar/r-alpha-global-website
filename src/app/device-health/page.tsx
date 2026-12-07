import type { Metadata } from "next";
import DeviceHealthDashboard from "@/components/device-health-dashboard";
import "./device-health.css";

export const metadata: Metadata = {
  title: "Device Health Monitor",
  description: "Free premium device and connection diagnostics for everyone, powered by R-Alpha.",
  robots: { index: false, follow: false },
};

export default function DeviceHealthPage() {
  return <DeviceHealthDashboard />;
}
