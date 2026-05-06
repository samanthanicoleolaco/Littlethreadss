import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "../../lib/store";
import { peso } from "../../lib/books";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your cart — LittleReads" }, { name: "description", content: "Review your selected books before checkout." }] }),
  component: CartPage,
});

function CartPage() {
  const { cart, setQty, removeFromCart } = useStore();
  const cartTotal = cart.reduce((total, item) => total + (item.book.price * item.qty), 0);
  const shipping = cartTotal > 999 || cartTotal === 0 ? 0 : 30;
  const total = cartTotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <div className="w-24 h-24 mx-auto rounded-full bg-primary-soft grid place-items-center mb-6"><ShoppingBag className="h-10 w-10" /></div>
        <h1 className="font-display text-3xl font-bold">Your cart is empty</h1>
        <p className="text-muted-foreground mt-2 mb-6">Let's find a story to take home.</p>
        <Link to="/search" search={{ q: "" }} className="inline-flex h-12 px-7 items-center rounded-full bg-primary text-primary-foreground font-bold shadow-lift hover:scale-105 transition-transform">Browse books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-8">Your cart <span className="text-muted-foreground font-medium text-2xl">({cart.length})</span></h1>
      <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div className="bg-card rounded-3xl shadow-soft overflow-hidden">
          {cart.map((c, i) => (
            <div key={c.book.id} className={`p-5 flex gap-5 items-center ${i > 0 ? "border-t border-border/60" : ""}`}>
              <Link to="/product/$id" params={{ id: c.book.id }} className="shrink-0">
                <img src={c.book.cover} alt={c.book.title} className="w-24 h-28 rounded-2xl object-cover shadow-soft" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to="/product/$id" params={{ id: c.book.id }}><h3 className="font-display font-semibold text-lg line-clamp-1 hover:text-gradient">{c.book.title}</h3></Link>
                <p className="text-xs text-muted-foreground">by {c.book.author}</p>
                <p className="font-display font-bold text-lg mt-1.5">{peso(c.book.price)}</p>
              </div>
              <div className="flex items-center bg-secondary rounded-full h-10">
                <button onClick={() => setQty(c.book.id, c.qty - 1)} className="w-10 h-10 grid place-items-center hover:bg-primary/20 rounded-l-full"><Minus className="h-3.5 w-3.5" /></button>
                <input value={c.qty} onChange={e => setQty(c.book.id, +e.target.value || 1)} className="w-12 text-center bg-transparent outline-none font-bold text-sm" />
                <button onClick={() => setQty(c.book.id, c.qty + 1)} className="w-10 h-10 grid place-items-center hover:bg-primary/20 rounded-r-full"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <p className="font-display font-bold text-lg w-24 text-right hidden md:block">{peso(c.book.price * c.qty)}</p>
              <button onClick={() => removeFromCart(c.book.id)} className="w-10 h-10 grid place-items-center rounded-full hover:bg-destructive/10 hover:text-destructive transition"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>

        <aside className="bg-card rounded-3xl p-7 shadow-card sticky top-28">
          <h2 className="font-display text-xl font-bold mb-4">Order summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold">{peso(cartTotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-semibold">{shipping === 0 ? <span className="text-success">FREE</span> : peso(shipping)}</span></div>
            {cartTotal < 999 && cartTotal > 0 && <p className="text-xs text-muted-foreground bg-butter/30 rounded-xl p-2.5">Add {peso(999 - cartTotal)} more for free shipping ✨</p>}
            <div className="border-t border-border pt-3 flex justify-between items-end">
              <span className="font-display font-semibold">Total</span>
              <span className="font-display text-2xl font-bold text-gradient">{peso(total)}</span>
            </div>
          </div>
          <Link to="/checkout" className="mt-6 w-full h-13 py-4 rounded-full bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-lift">
            Checkout <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/search" search={{ q: "" }} className="mt-3 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
