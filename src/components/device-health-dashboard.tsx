"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, Battery, CheckCircle2, Clock3, Cpu, HardDrive, Monitor, RefreshCw, ShieldCheck, Wifi, WifiOff, Zap } from "lucide-react";

type Snapshot = {
  checkedAt: string;
  online: boolean;
  batteryLevel: number | null;
  charging: boolean | null;
  cores: number | null;
  memory: number | null;
  storageUsage: number | null;
  storageQuota: number | null;
  connection: string | null;
  downlink: number | null;
  latency: number | null;
  secure: boolean;
  viewport: string;
  heapUsed: number | null;
  heapLimit: number | null;
};

type BatteryManagerLike = EventTarget & { level: number; charging: boolean };
type NavigatorWithDeviceInfo = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string; downlink?: number; addEventListener?: (type: string, listener: EventListener) => void; removeEventListener?: (type: string, listener: EventListener) => void };
};
type PerformanceWithMemory = Performance & { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } };

function formatBytes(value: number | null) {
  if (value === null) return "Not available";
  const units = ["B", "KB", "MB", "GB"];
  let amount = value;
  let unit = 0;
  while (amount >= 1024 && unit < units.length - 1) { amount /= 1024; unit += 1; }
  return amount.toFixed(unit === 0 ? 0 : 1) + " " + units[unit];
}

export default function DeviceHealthDashboard() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  const scan = useCallback(async () => {
    setScanning(true);
    setError("");
    try {
      const nav = navigator as NavigatorWithDeviceInfo;
      const batteryApi = nav as NavigatorWithDeviceInfo & { getBattery?: () => Promise<BatteryManagerLike> };
      let batteryLevel: number | null = null;
      let charging: boolean | null = null;
      if (batteryApi.getBattery) {
        try {
          const battery = await batteryApi.getBattery();
          batteryLevel = Math.round(battery.level * 100);
          charging = battery.charging;
        } catch { /* Battery access is optional and browser-controlled. */ }
      }

      let storageUsage: number | null = null;
      let storageQuota: number | null = null;
      if (navigator.storage?.estimate) {
        const estimate = await navigator.storage.estimate();
        storageUsage = estimate.usage ?? null;
        storageQuota = estimate.quota ?? null;
      }

      let latency: number | null = null;
      try {
        const started = performance.now();
        const response = await fetch("/favicon.svg", { cache: "no-store", method: "HEAD" });
        if (response.ok) latency = Math.round(performance.now() - started);
      } catch { /* A failed same-origin probe is reported as unavailable. */ }

      const memory = (performance as PerformanceWithMemory).memory;
      setSnapshot({
        checkedAt: new Date().toISOString(),
        online: navigator.onLine,
        batteryLevel,
        charging,
        cores: navigator.hardwareConcurrency || null,
        memory: nav.deviceMemory ?? null,
        storageUsage,
        storageQuota,
        connection: nav.connection?.effectiveType ?? null,
        downlink: nav.connection?.downlink ?? null,
        latency,
        secure: window.isSecureContext,
        viewport: window.innerWidth + " × " + window.innerHeight,
        heapUsed: memory?.usedJSHeapSize ?? null,
        heapLimit: memory?.jsHeapSizeLimit ?? null,
      });
    } catch {
      setError("The browser could not complete this scan. Try again.");
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    void scan();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void scan();
    }, 30000);
    const onOnline = () => void scan();
    const onOffline = () => void scan();
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [scan]);

  const score = useMemo(() => {
    if (!snapshot) return null;
    const checks = [snapshot.online, snapshot.secure, snapshot.latency !== null && snapshot.latency < 1000, snapshot.storageQuota === null || snapshot.storageUsage === null || snapshot.storageUsage / Math.max(snapshot.storageQuota, 1) < 0.9];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [snapshot]);

  const cards = snapshot ? [
    { icon: Wifi, title: "Network", value: snapshot.online ? "Connected" : "Offline", detail: [snapshot.connection?.toUpperCase(), snapshot.downlink !== null ? snapshot.downlink + " Mbps estimate" : null, snapshot.latency !== null ? snapshot.latency + " ms site response" : null].filter(Boolean).join(" · ") || "Connection details limited by browser", good: snapshot.online },
    { icon: Battery, title: "Battery", value: snapshot.batteryLevel !== null ? snapshot.batteryLevel + "%" : "Not exposed", detail: snapshot.charging === null ? "Battery API unavailable in this browser" : snapshot.charging ? "Charging" : "Not charging", good: snapshot.batteryLevel === null || snapshot.batteryLevel > 15 || snapshot.charging === true },
    { icon: Cpu, title: "Compute signals", value: snapshot.cores !== null ? snapshot.cores + " logical cores" : "Not exposed", detail: [snapshot.memory !== null ? snapshot.memory + " GB device memory estimate" : null, snapshot.heapUsed !== null ? formatBytes(snapshot.heapUsed) + " browser heap in use" : null].filter(Boolean).join(" · ") || "Hardware telemetry restricted", good: true },
    { icon: HardDrive, title: "Browser storage", value: formatBytes(snapshot.storageUsage), detail: snapshot.storageQuota !== null ? "Quota " + formatBytes(snapshot.storageQuota) : "Storage quota unavailable", good: snapshot.storageUsage === null || snapshot.storageQuota === null || snapshot.storageUsage / Math.max(snapshot.storageQuota, 1) < 0.9 },
    { icon: ShieldCheck, title: "Security context", value: snapshot.secure ? "Secure context" : "Not secure", detail: snapshot.secure ? "HTTPS or trusted local origin" : "Use HTTPS for secure browser features", good: snapshot.secure },
    { icon: Monitor, title: "Display", value: snapshot.viewport, detail: "Current browser viewport", good: true },
  ] : [];

  return (
    <main className="device-health-page">
      <div className="device-health-topline">R-ALPHA · DEVICE UTILITIES <span className="device-health-free-badge">PREMIUM · FREE FOR EVERYONE</span></div>
      <div className="device-health-heading">
        <div><p className="device-health-eyebrow"><Activity size={15}/> PERSONAL DEVICE CHECK</p><h1>Device health.</h1><p className="device-health-intro">A premium R-Alpha diagnostic experience, free for everyone. Check your browser-supported device signals and connection. No account, subscription or payment required. Scans run automatically while this page is open.</p></div>
        <button className="device-health-scan" onClick={() => void scan()} disabled={scanning}><RefreshCw size={16} className={scanning ? "device-health-spin" : ""}/>{scanning ? "Scanning…" : "Scan now"}</button>
      </div>
      {snapshot && <section className="device-health-overview">
        <div className="device-health-score"><span>Browser health indicators</span><strong>{score}<small>/100</small></strong><span className="device-health-status"><CheckCircle2 size={15}/> {score === 100 ? "All available checks look good" : "Review the indicators below"}</span></div>
        <div className="device-health-meta"><span><Clock3 size={15}/> Last scan {new Date(snapshot.checkedAt).toLocaleTimeString()}</span><span><Zap size={15}/> Automatic scan every 30 seconds</span><span><WifiOff size={15}/> Only runs while this page is open</span></div>
      </section>}
      {error && <p className="device-health-error" role="alert">{error}</p>}
      <section className="device-health-grid" aria-live="polite">
        {cards.map(({ icon: Icon, title, value, detail, good }) => <article className="device-health-card" key={title}><div className="device-health-card-head"><span><Icon size={19}/>{title}</span><i className={good ? "is-good" : "is-warn"} aria-label={good ? "OK" : "Check"}/></div><strong>{value}</strong><p>{detail}</p></article>)}
        {!snapshot && <div className="device-health-loading">Collecting browser-supported device information…</div>}
      </section>
      <section className="device-health-note"><h2>What this monitor can and cannot read</h2><p>Browsers restrict hardware access for privacy and security. Battery percentage, memory estimates, connection type and storage quota appear only when the browser supports them. This page cannot reliably read CPU temperature, physical battery wear, running apps, disk health, antivirus status or detailed hardware faults. A separate permission-based Windows or Android companion would be required for deeper diagnostics.</p><p><strong>Privacy:</strong> scans run in this browser tab. This dashboard does not upload device readings to R-Alpha servers or save a device history.</p></section>
    </main>
  );
}
