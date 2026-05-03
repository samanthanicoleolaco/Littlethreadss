import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Package, Truck, MapPin, Home, ChevronRight, Clock } from "lucide-react";
import { cn } from "../lib/utils";

export const Route = createFileRoute("/tracking")({
  head: () => ({ meta: [{ title: "Track your order — LittleReads" }, { name: "description", content: "Live tracking for your LittleReads order." }] }),
  component: Tracking,
});

const STEPS = [
  { id: 0, label: "Order Confirmed", icon: CheckCircle2, location: "LittleReads HQ, Quezon City", time: "Apr 30, 9:14 AM" },
  { id: 1, label: "Packed", icon: Package, location: "Warehouse · Pasig", time: "Apr 30, 2:42 PM" },
  { id: 2, label: "Shipped", icon: Truck, location: "Sort Hub · Manila", time: "May 1, 6:20 AM" },
  { id: 3, label: "In Transit", icon: Truck, location: "Regional Hub · Makati", time: "May 1, 11:08 AM" },
  { id: 4, label: "Out for Delivery", icon: MapPin, location: "Local Rider · Bel-Air", time: "May 2, 8:30 AM" },
  { id: 5, label: "Delivered", icon: Home, location: "Customer address", time: "Pending" },
];

function Tracking() {
  const [current, setCurrent] = useState(4);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold">Tracking</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-bold">Order #LR-2026-04829</p>
          <h1 className="font-display text-4xl font-bold mt-1">Out for delivery 🚚</h1>
          <p className="text-muted-foreground mt-1">Estimated arrival: <span className="text-foreground font-semibold">today before 5 PM</span></p>
        </div>
        <div className="flex gap-2 bg-card rounded-full p-1 shadow-soft">
          {[0, 1, 2, 3, 4, 5].map(s => (
            <button key={s} onClick={() => setCurrent(s)} className={cn("h-9 px-3 rounded-full text-xs font-bold transition-all", current === s ? "bg-primary text-primary-foreground" : "hover:bg-secondary")}>
              Stage {s + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Step tracker */}
      <div className="bg-card rounded-3xl p-6 md:p-8 shadow-card mb-6">
        <div className="relative">
          <div className="absolute top-7 left-0 right-0 h-1.5 bg-secondary rounded-full" />
          <div className="absolute top-7 left-0 h-1.5 bg-gradient-to-r from-primary to-mint rounded-full transition-all duration-700" style={{ width: `${(current / (STEPS.length - 1)) * 100}%` }} />
          <div className="relative grid grid-cols-6 gap-2">
            {STEPS.map((s, i) => {
              const active = i <= current;
              const isCurrent = i === current;
              return (
                <div key={s.id} className="flex flex-col items-center text-center">
                  <div className={cn(
                    "w-14 h-14 rounded-full grid place-items-center transition-all duration-500",
                    active ? "bg-primary text-primary-foreground shadow-lift" : "bg-secondary text-muted-foreground",
                    isCurrent && "ring-4 ring-primary/30 scale-110 animate-pulse"
                  )}>
                    <s.icon className="h-5 w-5" />
                  </div>
                  <p className={cn("mt-3 text-xs font-bold", active ? "text-foreground" : "text-muted-foreground")}>{s.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 hidden md:block">{s.time}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Map */}
        <div className="bg-card rounded-3xl shadow-card overflow-hidden">
          <div className="p-6 border-b border-border/60">
            <h3 className="font-display text-lg font-bold">Live route</h3>
            <p className="text-xs text-muted-foreground">Updated 2 minutes ago</p>
          </div>
          <FakeMap progress={current / (STEPS.length - 1)} />
        </div>

        {/* Timeline */}
        <div className="bg-card rounded-3xl shadow-card p-6">
          <h3 className="font-display text-lg font-bold mb-5">Timeline</h3>
          <div className="space-y-5">
            {[...STEPS].reverse().map((s, idx) => {
              const realIdx = STEPS.length - 1 - idx;
              const active = realIdx <= current;
              return (
                <div key={s.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={cn("w-9 h-9 rounded-full grid place-items-center shrink-0", active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>
                      <s.icon className="h-4 w-4" />
                    </div>
                    {idx < STEPS.length - 1 && <div className={cn("w-0.5 flex-1 mt-1 min-h-8", active ? "bg-primary/30" : "bg-border")} />}
                  </div>
                  <div className={cn("pb-4", !active && "opacity-50")}>
                    <p className="font-display font-semibold text-sm">{s.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.location}</p>
                    <p className="text-[11px] text-muted-foreground/80 mt-1 inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {s.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function FakeMap({ progress }: { progress: number }) {
  // SVG path from warehouse to customer with pin moving along it
  const pathD = "M 60 280 Q 180 80, 320 220 T 620 80";
  return (
    <div className="relative aspect-[16/10] bg-gradient-to-br from-mint/40 via-primary-soft to-butter/30 overflow-hidden">
      {/* grid */}
      <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 700 400" preserveAspectRatio="none">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      {/* roads */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 700 400" preserveAspectRatio="xMidYMid meet">
        <path d={pathD} fill="none" stroke="oklch(0.85 0.03 230)" strokeWidth="14" strokeLinecap="round" />
        <path d={pathD} fill="none" stroke="oklch(0.55 0.12 240)" strokeWidth="4" strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 - 500 * progress} className="transition-all duration-1000" />
        {/* dots */}
        <circle cx="60" cy="280" r="10" fill="oklch(0.55 0.12 240)" />
        <circle cx="320" cy="220" r="8" fill="oklch(0.7 0.13 155)" />
        <circle cx="620" cy="80" r="10" fill="oklch(0.68 0.18 25)" />
      </svg>

      {/* labels */}
      <Pin x="8%" y="68%" label="Warehouse" tone="bg-primary text-primary-foreground" />
      <Pin x="44%" y="52%" label="Sort Hub" tone="bg-mint" />
      <Pin x="86%" y="14%" label="You" tone="bg-destructive text-destructive-foreground" />

      {/* moving rider */}
      <RiderPin progress={progress} />

      {/* clouds */}
      <div className="absolute top-6 right-10 w-20 h-10 rounded-full bg-card/70 blur-xl" />
      <div className="absolute bottom-12 left-1/3 w-28 h-12 rounded-full bg-card/60 blur-xl" />
    </div>
  );
}

function Pin({ x, y, label, tone }: { x: string; y: string; label: string; tone: string }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center" style={{ left: x, top: y }}>
      <div className={cn("h-7 px-3 rounded-full font-bold text-xs grid place-items-center shadow-lift", tone)}>{label}</div>
    </div>
  );
}

function RiderPin({ progress }: { progress: number }) {
  // Approximate position along the bezier — sample
  // Linear-ish along the 3 anchors
  const points = [
    { x: 8, y: 68 }, { x: 44, y: 52 }, { x: 86, y: 14 }
  ];
  const seg = progress < 0.5 ? 0 : 1;
  const local = progress < 0.5 ? progress * 2 : (progress - 0.5) * 2;
  const a = points[seg], b = points[seg + 1];
  const x = a.x + (b.x - a.x) * local;
  const y = a.y + (b.y - a.y) * local - Math.sin(progress * Math.PI) * 8;
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-1000" style={{ left: `${x}%`, top: `${y}%` }}>
      <div className="w-12 h-12 rounded-full bg-foreground text-background grid place-items-center shadow-lift animate-[float_2s_ease-in-out_infinite]">
        <Truck className="h-5 w-5" />
      </div>
    </div>
  );
}
