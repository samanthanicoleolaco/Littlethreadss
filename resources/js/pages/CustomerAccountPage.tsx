import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "../lib/store";
import { Package, Heart, User, LogOut, Settings, ChevronRight, ShoppingBag, Clock, Sparkles } from "lucide-react";
import { cn } from "../lib/utils";
import { Book, peso } from "../lib/books";
import { useEffect, useState } from "react";
import axios from "axios";

export const Route = createFileRoute("/customeraccountpage")({
  head: () => ({ meta: [{ title: "My Account — LittleReads" }] }),
  component: CustomerAccountPage,
});

function CustomerAccountPage() {
  const { user, setUser, favorites } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate({ to: "/auth" });
    }
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    setUser(null);
    navigate({ to: "/" });
  };

  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    axios.get('/api/books').then(res => {
      const mapped = res.data.data.map((b: any) => ({
        ...b,
        id: String(b.id),
        cover: b.image_path || '',
        price: parseFloat(b.price),
        rating: 5,
        ageGroup: b.age_group_category || '4-6',
        learning: b.learning_category || 'Reading'
      }));
      setBooks(mapped);
    }).catch(console.error);
  }, []);

  const favoriteBooks = books.filter(b => favorites.includes(b.id)).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header Profile */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center gap-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#E64A8D] to-mint grid place-items-center text-white text-3xl font-display font-bold shadow-soft">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="font-display text-4xl font-bold text-slate-800 mb-1">{user.name}</h1>
            <p className="text-slate-500 font-medium">{user.email}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
              <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary-foreground text-xs font-bold uppercase tracking-wider">
                {user.role} Member
              </span>
              <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider">
                Joined May 2026
              </span>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="h-11 px-5 rounded-full border border-slate-200 text-sm font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors">
              <Settings className="h-4 w-4" />
              Settings
            </button>
            <button 
              onClick={handleLogout}
              className="h-11 px-5 rounded-full bg-slate-800 text-white text-sm font-bold flex items-center gap-2 hover:bg-slate-900 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8 grid lg:grid-cols-[1fr_380px] gap-8">
        <div className="space-y-8">
          {/* Quick Actions */}
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 px-2">Quick Access</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <Link to="/tracking" className="bg-white p-6 rounded-3xl shadow-soft hover:shadow-lift transition-all group">
                <div className="w-12 h-12 rounded-2xl bg-pink-50 text-[#E64A8D] grid place-items-center mb-4 group-hover:scale-110 transition-transform">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-800">Track Order</h3>
                <p className="text-xs text-slate-500 mt-1">Real-time shipping updates</p>
              </Link>
              <Link to="/search" className="bg-white p-6 rounded-3xl shadow-soft hover:shadow-lift transition-all group">
                <div className="w-12 h-12 rounded-2xl bg-mint/10 text-mint-foreground grid place-items-center mb-4 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-800">Shop Again</h3>
                <p className="text-xs text-slate-500 mt-1">Browse our latest collection</p>
              </Link>
              <Link to="/favorites" className="bg-white p-6 rounded-3xl shadow-soft hover:shadow-lift transition-all group">
                <div className="w-12 h-12 rounded-2xl bg-peach/10 text-peach-foreground grid place-items-center mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-slate-800">My Favorites</h3>
                <p className="text-xs text-slate-500 mt-1">{favorites.length} books saved</p>
              </Link>
            </div>
          </section>

          {/* Recent Orders */}
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Recent Orders</h2>
              <button className="text-xs font-bold text-primary-foreground hover:underline">View all</button>
            </div>
            <div className="bg-white rounded-3xl shadow-soft overflow-hidden">
              <div className="p-8 text-center py-20">
                <div className="w-16 h-16 rounded-full bg-slate-50 grid place-items-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-slate-300" />
                </div>
                <p className="font-display text-xl font-bold text-slate-800">No orders yet</p>
                <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto">
                  Your reading journey hasn't started yet. Browse our books to place your first order.
                </p>
                <Link to="/search" className="inline-flex items-center gap-2 mt-6 h-10 px-6 rounded-full bg-primary text-primary-foreground text-sm font-bold hover:scale-105 transition-transform">
                  Explore Books
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-8">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 px-2">My Top Picks</h2>
            <div className="bg-white rounded-3xl shadow-soft p-6 space-y-4">
              {favoriteBooks.length > 0 ? (
                <>
                  {favoriteBooks.map(book => (
                    <Link key={book.id} to="/product" search={{ id: book.id }} className="flex gap-4 group">
                      <img src={book.cover} className="w-16 h-20 rounded-xl object-cover shadow-soft group-hover:scale-105 transition-transform" />
                      <div className="flex-1 py-1">
                        <p className="font-bold text-slate-800 leading-tight group-hover:text-primary transition-colors">{book.title}</p>
                        <p className="text-xs text-slate-500 mt-1">by {book.author}</p>
                        <p className="text-sm font-bold text-slate-700 mt-2">{peso(book.price)}</p>
                      </div>
                    </Link>
                  ))}
                  <Link to="/favorites" className="block text-center pt-2 text-xs font-bold text-slate-400 hover:text-slate-600">
                    View all favorites
                  </Link>
                </>
              ) : (
                <div className="text-center py-8">
                  <Heart className="h-8 w-8 text-slate-200 mx-auto mb-3" />
                  <p className="text-xs font-medium text-slate-400 px-4">
                    Save books you love to see them here.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="bg-[#E64A8D] rounded-3xl p-6 text-white shadow-soft relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full group-hover:scale-125 transition-transform duration-500" />
            <Sparkles className="h-8 w-8 text-white/40 mb-4" />
            <h3 className="font-display text-xl font-bold mb-2">Member Rewards</h3>
            <p className="text-sm text-white/80 leading-relaxed mb-4">
              You've earned 150 reading points! Use them for discounts on your next purchase.
            </p>
            <button className="h-9 px-4 rounded-full bg-white text-[#E64A8D] text-xs font-bold hover:bg-slate-50 transition-colors">
              Claim Rewards
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
