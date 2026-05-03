import { Link, useLocation } from "@tanstack/react-router";
import { Search, ShoppingCart, Heart, User, Menu, X, BookOpen } from "lucide-react";
import { useState } from "react";
import { useStore } from "../lib/store";
import { cn } from "../lib/utils";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const { cart, favorites, user } = useStore();
  const location = useLocation();
  const isAdminPage = location.pathname === "/adminpage";
  if (isAdminPage) return null;

  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <nav className="sticky top-0 z-50 bg-[#F0F9FF]/90 backdrop-blur-md border-b border-sky-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between gap-10">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#0EA5E9] grid place-items-center text-white shadow-sm transition-transform group-hover:rotate-6">
            <BookOpen className="h-6 w-6" />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight text-slate-800 hidden sm:block">LittleReads</span>
        </Link>

        {/* Search */}
        {!isAdminPage && (
          <div className="hidden md:flex flex-1 max-w-xl relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-sky-300 group-focus-within:text-[#0EA5E9] transition-colors" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find your next favorite story..."
              className="w-full h-12 pl-14 pr-24 rounded-full bg-white border border-sky-100 outline-none text-sm font-medium placeholder:text-sky-300 focus:ring-4 ring-sky-50 transition-all"
            />
            <Link
              to="/search"
              search={{ q }}
              className="absolute right-1.5 top-1.5 h-9 px-6 rounded-full bg-[#0EA5E9] text-white text-xs font-bold flex items-center hover:bg-[#0284C7] transition-colors shadow-sm"
            >
              Search
            </Link>
          </div>
        )}

        {/* Action Icons */}
        <div className="flex items-center gap-2 md:gap-4">
          {!isAdminPage && (
            <>
              <Link to="/favorites" className="w-10 h-10 grid place-items-center rounded-xl text-slate-600 hover:bg-white hover:text-[#0EA5E9] hover:shadow-soft transition-all relative">
                <Heart className={cn("h-5 w-5", favorites.length > 0 && "fill-destructive text-destructive")} />
                {favorites.length > 0 && <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-destructive border-2 border-[#F0F9FF]" />}
              </Link>

              <Link to="/cart" className="w-10 h-10 grid place-items-center rounded-xl text-slate-600 hover:bg-white hover:text-[#0EA5E9] hover:shadow-soft transition-all relative">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1.5 rounded-full bg-[#0EA5E9] text-white text-[10px] font-bold grid place-items-center shadow-soft">
                    {cartCount}
                  </span>
                )}
              </Link>

              <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block" />
            </>
          )}

          <Link
            to={user ? (user.role === "admin" ? "/adminpage" : "/customeraccountpage") : "/auth"}
            className={cn(
              "flex items-center gap-3 pl-2 pr-1 py-1 rounded-full border border-transparent transition-all",
              !user
                ? "bg-white shadow-soft border-sky-100 px-4 hover:border-[#0EA5E9] hover:shadow-lift"
                : "hover:border-sky-200 hover:bg-white hover:shadow-soft"
            )}
          >
            <div className="text-right hidden lg:block">
              {user && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.role}</p>}
              <p className="text-xs font-bold text-slate-800">{user ? user.name.split(' ')[0] : "Sign In"}</p>
            </div>
            <div className={cn(
              "w-9 h-9 rounded-full border grid place-items-center transition-colors",
              user ? "bg-sky-50 border-sky-100 text-sky-500" : "bg-[#0EA5E9] border-[#0EA5E9] text-white"
            )}>
              <User className="h-5 w-5" />
            </div>
          </Link>

          {/* Mobile Toggle */}
          <button onClick={() => setOpen(!open)} className="md:hidden w-10 h-10 grid place-items-center rounded-xl text-slate-600 hover:bg-white transition-all">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-slate-100 p-8 space-y-8 animate-in slide-in-from-top duration-300">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search books..."
              className="w-full h-12 pl-12 pr-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none text-sm font-bold"
            />
          </div>
          <nav className="flex flex-col gap-6">
            <Link to="/" onClick={() => setOpen(false)} className="font-display text-xl font-bold text-slate-800 hover:text-[#0EA5E9] transition-colors">Home</Link>
            <Link to="/search" search={{ q: "" }} onClick={() => setOpen(false)} className="font-display text-xl font-bold text-slate-800 hover:text-[#0EA5E9] transition-colors">Shop Collection</Link>
            <Link
              to={user ? (user.role === "admin" ? "/adminpage" : "/customeraccountpage") : "/auth"}
              onClick={() => setOpen(false)}
              className="font-display text-xl font-bold text-slate-800 hover:text-[#0EA5E9] transition-colors"
            >
              {user ? "My Account" : "Sign In"}
            </Link>
          </nav>
        </div>
      )}
    </nav>
  );
}
