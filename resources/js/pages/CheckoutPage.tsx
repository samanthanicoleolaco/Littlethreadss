import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "../lib/store";
import { peso } from "../lib/books";
import { Wallet, Smartphone, Banknote, Check, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — LittleReads" }, { name: "description", content: "Complete your order with COD, GCash, or PayMaya." }] }),
  component: Checkout,
});

const PAY = [
  { id: "cod", label: "Cash on Delivery", desc: "Pay when your books arrive", icon: Banknote },
  { id: "gcash", label: "GCash", desc: "Fast and secure mobile payment", icon: Smartphone },
  { id: "paymaya", label: "PayMaya", desc: "Pay with your Maya wallet", icon: Wallet },
];

function Checkout() {
  const { cart, cartTotal } = useStore();
  const [pay, setPay] = useState("gcash");
  const navigate = useNavigate();
  const shipping = cartTotal > 999 ? 0 : 79;
  const total = cartTotal + shipping;

  const placeOrder = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Order placed! Tracking is now live.");
    setTimeout(() => navigate({ to: "/tracking" }), 600);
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
              <Field label="Full name" defaultValue="Maria Santos" />
              <Field label="Mobile number" defaultValue="+63 917 555 0123" />
              <Field label="Email" defaultValue="maria.santos@email.com" type="email" />
              <Field label="Postal code" defaultValue="1227" />
              <Field className="sm:col-span-2" label="Street address" defaultValue="42 Sampaguita Lane, Brgy. Bel-Air" />
              <Field label="City" defaultValue="Makati City" />
              <Field label="Province" defaultValue="Metro Manila" />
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
          <button type="submit" className="mt-6 w-full h-13 py-4 rounded-full bg-primary text-primary-foreground font-bold hover:scale-[1.02] transition-transform shadow-lift">Place order</button>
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
