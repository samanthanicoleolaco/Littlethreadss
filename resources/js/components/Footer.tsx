import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Mail,
  ArrowRight,
  ShieldCheck,
  Truck,
  Heart,
  Globe,
  MessageCircle,
  Send,
  Play
} from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-32 bg-[#F0F9FF] border-t border-sky-100">
      {/* Newsletter Section */}
      <div className="border-b border-sky-100/80 bg-white">
        <div className="max-w-7xl mx-auto px-8 py-14 flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="max-w-md text-center lg:text-left">
            <h3 className="font-display text-2xl font-bold text-sky-700 mb-2">Join the LittleReads Club</h3>
            <p className="text-sm text-slate-500 font-medium leading-relaxed">
              Get <span className="font-semibold text-sky-600">weekly</span> story recommendations and exclusive early-bird discounts
              for your <span className="font-semibold text-sky-600">little ones</span>.
            </p>
          </div>
          <div className="w-full max-w-md">
            <form className="relative group" onSubmit={(e) => e.preventDefault()}>
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-sky-300 group-focus-within:text-[#0EA5E9] transition-colors" />
              <input
                type="email"
                placeholder="Enter your email address"
                className="w-full h-14 pl-14 pr-40 rounded-2xl bg-[#F0F9FF] border border-sky-200 outline-none text-sm font-medium focus:ring-4 ring-sky-100 transition-all placeholder:text-slate-400"
              />
              <button className="absolute right-2 top-2 bottom-2 px-6 rounded-xl bg-[#0EA5E9] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#0284C7] transition-all shadow-md">
                Subscribe
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
        {/* Brand Column */}
        <div className="lg:col-span-2 pr-0 lg:pr-12">
          <div className="flex items-center gap-3 mb-5 group">
            <div className="w-11 h-11 grid place-items-center transition-transform group-hover:rotate-3">
              <img src="/images/logo.png" alt="LittleReads logo" className="h-8 w-8 object-contain drop-shadow-sm" />
            </div>
            <span className="font-display text-2xl font-bold text-slate-800 tracking-tight">LittleReads</span>
          </div>
          <p className="text-sm text-slate-500 leading-relaxed font-medium mb-8">
            Curating the finest children's literature to spark imagination
            and nurture a lifelong love for{" "}
            <span className="font-semibold text-slate-700">reading</span>.
            Proudly supporting local authors and{" "}
            <span className="font-semibold text-slate-700">Filipino storytellers</span>.
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Secure Payments
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Truck className="h-4 w-4 text-sky-500" />
              Nationwide Delivery
            </div>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6">Collections</h4>
          <ul className="space-y-4">
            {[
              { label: "New Arrivals", href: "/" },
              { label: "Best Sellers", href: "/" },
              { label: "Award Winners", href: "/" },
              { label: "Book Bundles", href: "/" },
              { label: "Gift Cards", href: "/" },
            ].map(l => (
              <li key={l.label}>
                <Link to={l.href as any} className="text-sm text-slate-500 font-medium hover:text-[#0EA5E9] hover:translate-x-1 transition-all inline-block">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6">Support</h4>
          <ul className="space-y-4">
            {[
              { label: "Help Center", href: "/" },
              { label: "Track Your Order", href: "/tracking" },
              { label: "Shipping Policy", href: "/" },
              { label: "Returns & Exchanges", href: "/" },
              { label: "Contact Us", href: "/" },
            ].map(l => (
              <li key={l.label}>
                <Link to={l.href as any} className="text-sm text-slate-500 font-medium hover:text-[#0EA5E9] hover:translate-x-1 transition-all inline-block">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-6">Company</h4>
          <ul className="space-y-4">
            {[
              { label: "Our Story", href: "/" },
              { label: "The Authors", href: "/" },
              { label: "Careers", href: "/" },
              { label: "Terms of Service", href: "/" },
              { label: "Privacy Policy", href: "/" },
            ].map(l => (
              <li key={l.label}>
                <Link to={l.href as any} className="text-sm text-slate-500 font-medium hover:text-[#0EA5E9] hover:translate-x-1 transition-all inline-block">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-8 py-7 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
            <p className="text-xs text-slate-400 font-bold tracking-tight">
              © 2026 LittleReads PH. All rights reserved.
            </p>
            <div className="flex items-center gap-1 text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
              Made with <Heart className="h-3 w-3 text-sky-400 fill-sky-400 mx-0.5" /> in the Philippines
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex gap-3">
              {["GCash", "PayMaya", "COD", "Visa"].map(p => (
                <div key={p} className="h-6 px-2.5 rounded-full border border-slate-200 bg-slate-50 flex items-center hover:border-sky-200 hover:bg-sky-50 transition-colors cursor-help">
                  <span className="text-[9px] font-black text-slate-500">{p}</span>
                </div>
              ))}
            </div>
            <div className="h-5 w-px bg-slate-100 hidden sm:block" />
            <div className="flex items-center gap-3">
                {[Globe, MessageCircle, Send, Play].map((Icon, i) => (
                <a key={i} href="#" className="text-sky-400 hover:text-[#0EA5E9] hover:scale-110 transition-all">
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
