import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "../../lib/store";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Package, ChevronRight, Clock, ShoppingBag } from "lucide-react";
import axios from "axios";

export const Route = createFileRoute("/myorders")({
  head: () => ({ meta: [{ title: "My Orders — LittleReads" }] }),
  component: MyOrdersPage,
});

function MyOrdersPage() {
  const { user } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate({ to: "/auth" }); return; }
    axios.get('/api/orders')
      .then(res => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  function formatOrderDate(iso: string) {
    if (!iso) return "—";
    return new Date(iso).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
  }

  const statusColors: Record<string, string> = {
    Placed: "bg-yellow-100 text-yellow-700",
    Packed: "bg-blue-100 text-blue-700",
    Shipped: "bg-indigo-100 text-indigo-700",
    "In Transit": "bg-purple-100 text-purple-700",
    "Out for Delivery": "bg-sky-100 text-[#0EA5E9]",
    Delivered: "bg-green-100 text-green-700",
  };

  return (
    <div className="min-h-screen bg-[#F0F9FF] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-sky-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-10">
          <nav className="flex items-center gap-1 text-xs text-slate-400 mb-3">
            <Link to="/" className="hover:text-sky-500 transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-700 font-semibold">My Orders</span>
          </nav>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0EA5E9] grid place-items-center">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-slate-800">My Orders</h1>
              <p className="text-slate-500 text-sm mt-0.5">Track and manage your purchases</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mt-8">
        {loading ? (
          <div className="text-center py-24 text-slate-400">Loading orders…</div>
        ) : orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      Order #LR-{String(order.id).padStart(7, '0')}
                    </p>
                    <p className="text-sm text-slate-500 mt-0.5">{formatOrderDate(order.placed_at ?? order.created_at)}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[order.status] ?? "bg-sky-100 text-[#0EA5E9]"}`}>
                    {order.status}
                  </span>
                </div>
                <div className="divide-y divide-slate-50">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-4 py-3">
                      {item.book?.cover_image && (
                        <img src={item.book.cover_image} className="w-12 h-16 rounded-xl object-cover shadow-sm" />
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-slate-800 text-sm">{item.book?.title ?? "Book"}</p>
                        <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-700 text-sm">₱{Number(item.unit_price).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                  <p className="text-sm font-bold text-slate-800">Total: ₱{Number(order.total).toLocaleString()}</p>
                  <Link
                    to="/tracking"
                    search={{ order: order.id }}
                    className="flex items-center gap-2 h-9 px-4 rounded-full bg-[#0EA5E9] text-white text-xs font-bold hover:bg-[#0284C7] transition-colors"
                  >
                    Track Order <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center py-24">
            <div className="w-20 h-20 rounded-full bg-sky-50 grid place-items-center mx-auto mb-6">
              <Clock className="h-10 w-10 text-sky-200" />
            </div>
            <p className="font-display text-2xl font-bold text-slate-800">No orders yet</p>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
              Your reading journey hasn't started yet. Browse our collection and place your first order!
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 mt-6 h-11 px-8 rounded-full bg-[#0EA5E9] text-white text-sm font-bold hover:bg-[#0284C7] transition-colors shadow-sm"
            >
              <ShoppingBag className="h-4 w-4" /> Browse Books
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
