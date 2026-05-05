import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { CheckCircle2, Package, Truck, MapPin, Home, ChevronRight, Clock, Navigation } from "lucide-react";
import { cn } from "../../lib/utils";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import axios from "axios";

// Fix leaflet marker icons
const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const riderIcon = L.divIcon({
  className: '',
  html: `<div style="width:44px;height:44px;background:#0EA5E9;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(14,165,233,0.5);border:3px solid white;">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
  </div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const youIcon = L.divIcon({
  className: '',
  html: `<div style="width:40px;height:40px;background:#EF4444;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(239,68,68,0.5);border:3px solid white;">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const warehouseIcon = L.divIcon({
  className: '',
  html: `<div style="background:#0EA5E9;color:white;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.2)">📦 Warehouse</div>`,
  iconSize: [110, 28],
  iconAnchor: [55, 14],
});

// Interpolate along a list of coords given a 0-1 progress
function interpolatePath(coords: [number, number][], progress: number): [number, number] {
  if (progress <= 0) return coords[0];
  if (progress >= 1) return coords[coords.length - 1];
  const totalSegments = coords.length - 1;
  const scaledProgress = progress * totalSegments;
  const segIndex = Math.floor(scaledProgress);
  const segProgress = scaledProgress - segIndex;
  const a = coords[Math.min(segIndex, totalSegments - 1)];
  const b = coords[Math.min(segIndex + 1, totalSegments)];
  return [
    a[0] + (b[0] - a[0]) * segProgress,
    a[1] + (b[1] - a[1]) * segProgress,
  ];
}

function FlyTo({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => { map.flyTo(center, 14, { duration: 1.2 }); }, [center]);
  return null;
}

const STEPS = [
  { id: 0, label: "Order Confirmed", icon: CheckCircle2, statusKey: "Placed" },
  { id: 1, label: "Packed",          icon: Package,      statusKey: "Packed" },
  { id: 2, label: "Shipped",         icon: Truck,        statusKey: "Shipped" },
  { id: 3, label: "In Transit",      icon: Truck,        statusKey: "In Transit" },
  { id: 4, label: "Out for Delivery",icon: MapPin,       statusKey: "Out for Delivery" },
  { id: 5, label: "Delivered",       icon: Home,         statusKey: "Delivered" },
];

const STATUS_TO_STEP: Record<string, number> = {
  "Pending": 0, "Placed": 0, "Order Confirmed": 0, "Confirmed": 0, "Packed": 1, "Shipped": 2,
  "In Transit": 3, "Out for Delivery": 4, "Delivered": 5, "Completed": 5,
};

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Pending";
  const d = new Date(iso);
  return d.toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
}

// Warehouse: LittleReads HQ (Quezon City)
const WAREHOUSE: [number, number] = [14.6760, 121.0437];

export const Route = createFileRoute("/tracking")({
  head: () => ({ meta: [{ title: "Track your order — LittleReads" }, { name: "description", content: "Live tracking for your LittleReads order." }] }),
  validateSearch: (search: Record<string, unknown>) => ({
    order: search.order ? Number(search.order) : undefined,
  }),
  component: Tracking,
});

function Tracking() {
  const { order: orderId } = Route.useSearch();
  const [current, setCurrent] = useState(4);
  const [orderData, setOrderData] = useState<any>(null);
  const [stepTimes, setStepTimes] = useState<string[]>(["—", "—", "—", "—", "—", "Pending"]);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [locating, setLocating] = useState(true);
  const watchRef = useRef<number | null>(null);

  // Fetch real order data
  useEffect(() => {
    if (!orderId) return;
    axios.get(`/api/orders/${orderId}`)
      .then(res => {
        const o = res.data;
        setOrderData(o);

        // Determine current step from status
        const stepIdx = STATUS_TO_STEP[o.status] ?? 0;
        setCurrent(stepIdx);

        // Build step times: step 0 uses placed_at, others use trackingUpdates
        const times: string[] = ["Pending", "Pending", "Pending", "Pending", "Pending", "Pending"];
        times[0] = formatDate(o.placed_at);

        if (o.tracking_updates) {
          for (const update of o.tracking_updates) {
            const idx = STATUS_TO_STEP[update.status];
            if (idx !== undefined) {
              times[idx] = formatDate(update.tracked_at);
            }
          }
        }
        setStepTimes(times);
      })
      .catch(() => {});
  }, [orderId]);

  // Build route from warehouse → user live position
  const route: [number, number][] = userPos
    ? [WAREHOUSE, [WAREHOUSE[0] - 0.03, WAREHOUSE[1] + 0.04], [userPos[0] + 0.015, userPos[1] - 0.01], userPos]
    : [WAREHOUSE];

  const progress = current / (STEPS.length - 1);
  const riderPos = userPos ? interpolatePath(route, progress) : WAREHOUSE;
  const mapCenter: [number, number] = userPos ?? WAREHOUSE;

  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser.");
      setLocating(false);
      return;
    }
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPos([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
        setGpsError(null);
      },
      (err) => {
        setGpsError(err.message);
        setLocating(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold">Tracking</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-bold">
            Order {orderData ? `#LR-${String(orderData.id).padStart(7, '0')}` : (orderId ? `#LR-${String(orderId).padStart(7, '0')}` : '#LR-0000000')}
          </p>
          <h1 className="font-display text-4xl font-bold mt-1">
            {STEPS[current]?.label ?? "Tracking"} {current === 4 ? "🚚" : current === 5 ? "✅" : "📦"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {current < 5
              ? <>Estimated arrival: <span className="text-foreground font-semibold">today before 5 PM</span></>
              : <span className="text-green-600 font-semibold">Your order has been delivered!</span>
            }
          </p>
        </div>
        {/* GPS status badge */}
        <div className={cn("flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold",
          locating ? "bg-yellow-50 text-yellow-600" :
          gpsError ? "bg-red-50 text-red-500" :
          "bg-green-50 text-green-600"
        )}>
          <Navigation className="w-3.5 h-3.5" />
          {locating ? "Getting your location…" : gpsError ? "Location unavailable" : "Live GPS active"}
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
                  <button
                    onClick={() => setCurrent(i)}
                    className={cn(
                      "w-14 h-14 rounded-full grid place-items-center transition-all duration-500",
                      active ? "bg-primary text-primary-foreground shadow-lift" : "bg-secondary text-muted-foreground",
                      isCurrent && "ring-4 ring-primary/30 scale-110"
                    )}
                  >
                    <s.icon className="h-5 w-5" />
                  </button>
                  <p className={cn("mt-3 text-xs font-bold", active ? "text-foreground" : "text-muted-foreground")}>{s.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 hidden md:block">{stepTimes[i]}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        {/* Real Leaflet Map */}
        <div className="bg-card rounded-3xl shadow-card overflow-hidden">
          <div className="p-6 border-b border-border/60 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold">Live route</h3>
              <p className="text-xs text-muted-foreground">
                {locating ? "Acquiring GPS signal…" : gpsError ? "Using approximate location" : "Updated in real-time"}
              </p>
            </div>
            {userPos && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Live
              </span>
            )}
          </div>
          <div style={{ height: 420 }}>
            <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={true}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {userPos && <FlyTo center={userPos} />}

              {/* Warehouse marker */}
              <Marker position={WAREHOUSE} icon={warehouseIcon}>
                <Popup>📦 LittleReads Warehouse<br />Quezon City</Popup>
              </Marker>

              {/* User/destination marker */}
              {userPos && (
                <Marker position={userPos} icon={youIcon}>
                  <Popup>📍 Your location<br />Delivery destination</Popup>
                </Marker>
              )}

              {/* Rider position marker */}
              {userPos && (
                <Marker position={riderPos} icon={riderIcon}>
                  <Popup>🚚 Your package is here!</Popup>
                </Marker>
              )}

              {/* Route line */}
              {userPos && route.length > 1 && (
                <Polyline
                  positions={route}
                  pathOptions={{ color: '#0EA5E9', weight: 4, opacity: 0.7, dashArray: '8 6' }}
                />
              )}
            </MapContainer>
          </div>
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
                    <p className="text-[11px] text-muted-foreground/80 mt-1 inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {stepTimes[realIdx]}</p>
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
