import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useStore } from "../../lib/store";
import { peso } from "../../lib/books";
import { Smartphone, Banknote, Check, ChevronRight, Crosshair, MapPin, Search } from "lucide-react";
import { cn } from "../../lib/utils";
import { toast } from "sonner";
import axios from "axios";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — LittleReads" }, { name: "description", content: "Complete your order with COD, GCash, or PayMaya." }] }),
  component: Checkout,
});

const PAY = [
  { id: "cod", label: "Cash on Delivery", desc: "Pay when your books arrive", icon: Banknote },
  { id: "gcash", label: "GCash", desc: "Fast and secure mobile payment", icon: Smartphone },
];

const DEFAULT_CENTER: [number, number] = [14.5995, 120.9842];

type DeliveryForm = {
  full_name: string;
  phone: string;
  address: string;
  notes: string;
  latitude: number | null;
  longitude: number | null;
};

function Checkout() {
  const { cart, clearCart, user, setUser } = useStore();
  const cartTotal = cart.reduce((total, item) => total + (item.book.price * item.qty), 0);
  const [pay, setPay] = useState("gcash");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryForm>({
    full_name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    notes: "",
    latitude: null,
    longitude: null,
  });
  const navigate = useNavigate();
  const shipping = cartTotal > 999 || cartTotal === 0 ? 0 : 30;
  const total = cartTotal + shipping;
  const selectedPosition: [number, number] | null = delivery.latitude && delivery.longitude
    ? [delivery.latitude, delivery.longitude]
    : null;

  const updateLocation = async (lat: number, lng: number, shouldReverseGeocode = true) => {
    setDelivery(prev => ({ ...prev, latitude: lat, longitude: lng }));

    if (!shouldReverseGeocode) return;

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data?.display_name) {
        setDelivery(prev => ({
          ...prev,
          address: data.display_name,
          latitude: lat,
          longitude: lng,
        }));
      }
    } catch {
      // Coordinates are enough to verify delivery location.
    }
  };

  const findAddressOnMap = async () => {
    if (!delivery.address.trim()) {
      toast.error("Please enter a delivery address first.");
      return;
    }

    setIsSearching(true);
    try {
      const query = encodeURIComponent(delivery.address);
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ph&q=${query}`);
      const results = await response.json();

      if (!results?.length) {
        toast.error("Delivery address was not verified. Pick the exact pin on the map.");
        return;
      }

      const lat = Number(results[0].lat);
      const lng = Number(results[0].lon);
      setDelivery(prev => ({
        ...prev,
        address: results[0].display_name || prev.address,
        latitude: lat,
        longitude: lng,
      }));
      toast.success("Delivery location verified.");
    } catch {
      toast.error("Delivery address was not verified. Pick the exact pin on the map.");
    } finally {
      setIsSearching(false);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Location is not available on this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateLocation(position.coords.latitude, position.coords.longitude);
        toast.success("Delivery location verified.");
        setIsLocating(false);
      },
      () => {
        toast.error("Location permission was denied.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!user?.token) {
      setUser(null);
      toast.error("Please log in again before placing your order.");
      navigate({ to: "/auth" });
      return;
    }

    if (!delivery.latitude || !delivery.longitude) {
      toast.error("Delivery address was not verified. Choose the exact location on the map.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post("/api/checkout", {
        payment_method: pay,
        full_name: delivery.full_name,
        phone: delivery.phone,
        address: delivery.address,
        notes: delivery.notes,
        latitude: delivery.latitude,
        longitude: delivery.longitude,
        items: cart.map((item) => ({
          book_id: item.book.id,
          quantity: item.qty,
        })),
      }, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      clearCart();
      await axios.delete("/api/cart", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }).catch(() => {});
      toast.success("Order placed! Tracking is now live.");
      navigate({ to: "/tracking", search: { order: response.data.order_id } });
    } catch (error: any) {
      if (error.response?.status === 401 || error.response?.data?.message === "Unauthenticated.") {
        setUser(null);
        toast.error("Please log in again before placing your order.");
        navigate({ to: "/auth" });
        return;
      }

      toast.error(error.response?.data?.message || "Unable to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return <div className="max-w-3xl mx-auto px-6 py-20 text-center"><p className="font-display text-2xl">Your cart is empty.</p><Link to="/search" search={{ q: "" }} className="mt-6 inline-flex h-12 px-7 items-center rounded-full bg-primary text-primary-foreground font-bold">Shop books</Link></div>;
  }

  return (
    <form onSubmit={placeOrder} className="max-w-7xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
        <Link to="/cart" className="hover:text-foreground">Cart</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold">Checkout</span>
      </nav>
      <h1 className="font-display text-4xl font-bold mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        <div className="space-y-6">
          {/* Delivery */}
          <section className="bg-card rounded-3xl p-7 shadow-soft">
            <h2 className="font-display text-xl font-bold mb-5">Delivery details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field
                label="Full name"
                required
                value={delivery.full_name}
                onChange={(e) => setDelivery({ ...delivery, full_name: e.target.value })}
              />
              <Field
                label="Mobile number"
                required
                value={delivery.phone}
                onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })}
              />
              <Field
                className="sm:col-span-2"
                label="Delivery address"
                required
                value={delivery.address}
                onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
              />
              <div className="sm:col-span-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={findAddressOnMap}
                  disabled={isSearching}
                  className="h-11 px-5 rounded-2xl bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-sky-600 transition-colors disabled:opacity-60"
                >
                  <Search className="h-4 w-4" />
                  {isSearching ? "Searching..." : "Find on map"}
                </button>
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  disabled={isLocating}
                  className="h-11 px-5 rounded-2xl bg-secondary text-foreground text-xs font-bold inline-flex items-center gap-2 hover:bg-secondary/80 transition-colors disabled:opacity-60"
                >
                  <Crosshair className="h-4 w-4" />
                  {isLocating ? "Locating..." : "Use my location"}
                </button>
                {selectedPosition && (
                  <span className="h-11 px-4 rounded-2xl bg-emerald-50 text-emerald-600 text-xs font-bold inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Location verified
                  </span>
                )}
              </div>
              <div className="sm:col-span-2 h-[340px] overflow-hidden rounded-3xl border border-border bg-secondary">
                <DeliveryMap
                  position={selectedPosition}
                  onPick={(lat, lng) => updateLocation(lat, lng)}
                />
              </div>
              <Field
                className="sm:col-span-2"
                label="Order notes"
                value={delivery.notes}
                onChange={(e) => setDelivery({ ...delivery, notes: e.target.value })}
              />
            </div>
          </section>

          {/* Payment */}
          <section className="bg-card rounded-3xl p-7 shadow-soft">
            <h2 className="font-display text-xl font-bold mb-5">Payment method</h2>
            <div className="space-y-3">
              {PAY.map(p => (
                <label key={p.id} className={cn(
                  "flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all",
                  pay === p.id ? "border-primary bg-primary-soft/40 shadow-soft" : "border-border hover:border-primary/40"
                )}>
                  <input type="radio" name="pay" value={p.id} checked={pay === p.id} onChange={() => setPay(p.id)} className="sr-only" />
                  <div className={cn("w-12 h-12 rounded-2xl grid place-items-center", pay === p.id ? "bg-primary text-primary-foreground" : "bg-secondary")}>
                    <p.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-display font-semibold">{p.label}</p>
                    <p className="text-xs text-muted-foreground">{p.desc}</p>
                  </div>
                  <div className={cn("w-6 h-6 rounded-full border-2 grid place-items-center", pay === p.id ? "border-primary bg-primary" : "border-border")}>
                    {pay === p.id && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
                  </div>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="bg-card rounded-3xl p-7 shadow-card sticky top-28">
          <h2 className="font-display text-xl font-bold mb-4">Order summary</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {cart.map(c => (
              <div key={c.book.id} className="flex gap-3 items-center text-sm">
                <img src={c.book.cover} alt="" className="w-12 h-14 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold line-clamp-1">{c.book.title}</p>
                  <p className="text-xs text-muted-foreground">Qty {c.qty}</p>
                </div>
                <p className="font-bold text-sm">{peso(c.book.price * c.qty)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2 text-sm border-t border-border pt-4">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold">{peso(cartTotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-success">FREE</span> : peso(shipping)}</span></div>
            <div className="flex justify-between items-end pt-2 border-t border-border">
              <span className="font-display font-semibold">Total</span>
              <span className="font-display text-2xl font-bold text-gradient">{peso(total)}</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full h-13 py-4 rounded-full bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition-transform shadow-lift disabled:opacity-60 disabled:hover:scale-100"
          >
            {isSubmitting ? "Placing order..." : "Place order"}
          </button>
          <p className="text-[11px] text-center text-muted-foreground mt-3">By placing this order you agree to our Terms.</p>
        </aside>
      </div>
    </form>
  );
}

function Field({ label, className, ...props }: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-xs font-bold text-muted-foreground mb-1.5 uppercase tracking-wider">{label}</span>
      <input {...props} className="w-full h-12 px-4 rounded-2xl bg-secondary/60 border border-transparent focus:bg-card focus:border-primary outline-none text-sm font-medium transition-all" />
    </label>
  );
}

function DeliveryMap({ position, onPick }: { position: [number, number] | null; onPick: (lat: number, lng: number) => void }) {
  const center = position ?? DEFAULT_CENTER;

  return (
    <MapContainer center={center} zoom={position ? 16 : 12} className="h-full w-full" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapClickHandler onPick={onPick} />
      <RecenterMap center={center} zoom={position ? 16 : 12} />
      {position && (
        <Marker
          position={position}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const marker = event.target;
              const next = marker.getLatLng();
              onPick(next.lat, next.lng);
            },
          }}
        >
          <Popup>Delivery location</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (event) => onPick(event.latlng.lat, event.latlng.lng),
  });
  return null;
}

function RecenterMap({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom);
  }, [center[0], center[1], zoom]);

  return null;
}
