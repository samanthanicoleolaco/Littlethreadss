import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, ShieldCheck, Truck, BadgeCheck, Star, ArrowRight } from "lucide-react";
import hero1 from "../assets/hero-1.png";
import hero2 from "../assets/hero-2.png";
import hero3 from "../assets/hero-3.png";
import { Book } from "../lib/books";
import { BookCard } from "../components/BookCard";
import { cn } from "../lib/utils";
import axios from "axios";

export const Route = createFileRoute("/")(  {
  head: () => ({
    meta: [
      { title: "LittleReads — Children's books that spark imagination" },
      { name: "description", content: "Hand-picked children's books across ages, genres, and learning categories. Soft, joyful, and made for little readers in the Philippines." },
    ],
  }),
  component: Home,
});

const SLIDES = [
  { img: hero1, kicker: "Bedtime Stories", title: "Where little dreams\nbegin to soar", sub: "Up to 30% off on bestsellers this week", cta: "Shop bedtime tales", tone: "from-primary/40 to-mint/30" },
  { img: hero2, kicker: "Big Sale", title: "New friends,\nbrand new prices", sub: "Curated bundles starting at ₱259", cta: "See the sale", tone: "from-peach/40 to-butter/30" },
  { img: hero3, kicker: "Learn & Play", title: "Stories that teach,\nworlds that inspire", sub: "Educational picks chosen by teachers", cta: "Explore learning", tone: "from-butter/50 to-primary/30" },
];

const CATEGORIES = [
  { label: "Ages 0–3",   emoji: "🍼", bg: "bg-emerald-100" },
  { label: "Ages 4–6",   emoji: "🧸", bg: "bg-amber-100"   },
  { label: "Ages 7–9",   emoji: "🎒", bg: "bg-orange-100"  },
  { label: "Bedtime",    emoji: "🌙", bg: "bg-sky-100"     },
  { label: "Adventure",  emoji: "🗺️", bg: "bg-emerald-100" },
  { label: "Educational",emoji: "📚", bg: "bg-amber-100"   },
  { label: "Fantasy",    emoji: "🐉", bg: "bg-orange-100"  },
  { label: "Nature",     emoji: "🌿", bg: "bg-sky-100"     },
];

function HeroCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI(p => (p + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative max-w-7xl mx-auto px-6 pt-8">
      <div className="relative overflow-hidden rounded-[2.5rem] shadow-card aspect-[16/7] bg-card">
        {SLIDES.map((slide, idx) => (
          <div key={idx} className={cn("absolute inset-0 transition-opacity duration-700", idx === i ? "opacity-100" : "opacity-0 pointer-events-none")}>
            <div className={cn("absolute inset-0 bg-gradient-to-br", slide.tone)} />
            <img src={slide.img} alt="" className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-90" />
            <div className="absolute inset-0 grid grid-cols-2">
              <div className="flex flex-col justify-center p-12 lg:p-16 gap-4">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/90 backdrop-blur w-fit text-xs font-bold uppercase tracking-wider"><Sparkles className="h-3.5 w-3.5" />{slide.kicker}</span>
                <h1 className="font-display text-4xl lg:text-6xl font-bold leading-[1.05] whitespace-pre-line">{slide.title}</h1>
                <p className="text-base lg:text-lg text-foreground/70 max-w-md">{slide.sub}</p>
                <Link to="/search" search={{ q: "" }} className="mt-2 inline-flex items-center gap-2 h-12 px-7 rounded-full bg-foreground text-background font-semibold w-fit hover:scale-105 transition-transform shadow-lift">
                  {slide.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}

        <button onClick={() => setI(p => (p - 1 + SLIDES.length) % SLIDES.length)} className="absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 backdrop-blur grid place-items-center hover:scale-110 transition-transform shadow-soft" aria-label="Previous"><ChevronLeft className="h-5 w-5" /></button>
        <button onClick={() => setI(p => (p + 1) % SLIDES.length)} className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-card/90 backdrop-blur grid place-items-center hover:scale-110 transition-transform shadow-soft" aria-label="Next"><ChevronRight className="h-5 w-5" /></button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {SLIDES.map((_, idx) => (
            <button key={idx} onClick={() => setI(idx)} className={cn("h-2 rounded-full transition-all", idx === i ? "w-8 bg-foreground" : "w-2 bg-foreground/30")} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Section({ title, kicker, children }: { title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section className="max-w-7xl mx-auto px-6 mt-20">
      <div className="flex items-end justify-between mb-8 gap-4">
        <div>
          {kicker && <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-bold mb-2">{kicker}</p>}
          <h2 className="font-display text-3xl md:text-4xl font-bold">{title}</h2>
        </div>
        <Link to="/search" search={{ q: "" }} className="text-sm font-semibold text-foreground/70 hover:text-foreground inline-flex items-center gap-1 group">
          See all <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      {children}
    </section>
  );
}

/** Skeleton card shown while books are loading */
function BookCardSkeleton() {
  return (
    <div className="bg-card rounded-[2rem] p-4 shadow-soft animate-pulse">
      <div className="aspect-[3/4] rounded-2xl bg-slate-100 mb-4" />
      <div className="px-1 space-y-2">
        <div className="h-3 w-3/4 bg-slate-100 rounded-full" />
        <div className="h-3 w-1/2 bg-slate-100 rounded-full" />
        <div className="h-4 w-1/3 bg-slate-100 rounded-full mt-4" />
      </div>
    </div>
  );
}

function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/books').then(res => {
      const mapped = res.data.data.map((b: any) => ({
        ...b,
        id: String(b.id),
        cover: b.image_path || '',
        price: parseFloat(b.price),
        rating: 5,
        reviews: 0,
        ageGroup: b.age_group_category || '4-6',
        learning: b.learning_category || 'Reading',
        stock: b.stock_quantity,
      }));
      setBooks(mapped);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const featured = books.slice(0, 4);
  const trending = books.slice(4, 8);

  return (
    <div className="pb-12">
      <HeroCarousel />

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 mt-14">
        <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
          {CATEGORIES.map(c => (
            <Link key={c.label} to="/search" search={{ q: c.label }} className="group flex flex-col items-center">
              <div className={cn(
                "w-full aspect-square rounded-[1.75rem] flex items-center justify-center text-3xl",
                "shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-md",
                c.bg
              )}>
                <span className="text-2xl md:text-3xl transition-transform duration-300 group-hover:scale-110 select-none">{c.emoji}</span>
              </div>
              <p className="mt-2.5 text-center text-[11px] md:text-xs font-semibold text-slate-600 group-hover:text-sky-600 transition-colors">{c.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <Section kicker="Loved by parents" title="Featured books">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <BookCardSkeleton key={i} />)
            : featured.length > 0
              ? featured.map(b => <BookCard key={b.id} book={b} />)
              : (
                <div className="col-span-4 bg-card rounded-3xl p-14 text-center shadow-soft">
                  <p className="text-4xl mb-4">📚</p>
                  <p className="font-display text-xl font-bold text-slate-700">No books yet</p>
                  <p className="text-sm text-muted-foreground mt-2">Books posted by the admin will appear here.</p>
                </div>
              )
          }
        </div>
      </Section>

      {/* Promo banner */}
      <section className="max-w-7xl mx-auto px-6 mt-20">
        <div
          className="relative overflow-hidden rounded-[2rem] p-10 md:p-14 shadow-card"
          style={{ background: "linear-gradient(135deg, #8ECAE6 0%, #95D5B2 100%)" }}
        >
          <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full blur-3xl" style={{ background: "rgba(255,209,102,0.35)" }} />
          <div className="absolute -left-10 -top-10 w-60 h-60 rounded-full blur-3xl" style={{ background: "rgba(255,180,162,0.35)" }} />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-white/80 backdrop-blur text-xs font-bold uppercase tracking-wider mb-4 text-slate-700">Limited time</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight text-slate-900">Free shipping on orders over ₱999</h2>
              <p className="mt-3 text-slate-700/80 max-w-md text-sm leading-relaxed">Build your little library and we'll deliver it free, nationwide. Plus a free bookmark with every order. ✨</p>
              <Link to="/search" search={{ q: "" }} className="mt-6 inline-flex h-12 px-7 items-center gap-2 rounded-full bg-slate-900 text-white font-semibold text-sm hover:scale-105 transition-transform shadow-lg">Start shopping <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Books */}
      <Section kicker="What's hot right now" title="Trending books">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <BookCardSkeleton key={i} />)
            : trending.length > 0
              ? trending.map(b => <BookCard key={b.id} book={b} />)
              : featured.length > 0
                ? featured.map(b => <BookCard key={b.id} book={b} />)
                : (
                  <div className="col-span-4 bg-card rounded-3xl p-14 text-center shadow-soft">
                    <p className="text-4xl mb-4">🔥</p>
                    <p className="font-display text-xl font-bold text-slate-700">Coming soon</p>
                    <p className="text-sm text-muted-foreground mt-2">Trending picks will appear as our collection grows.</p>
                  </div>
                )
          }
        </div>
      </Section>

      {/* Trust */}
      <section className="max-w-7xl mx-auto px-6 mt-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: BadgeCheck, label: "Verified sellers", desc: "100% authentic books" },
            { icon: ShieldCheck, label: "Safe payments", desc: "GCash, PayMaya, COD" },
            { icon: Truck, label: "Fast nationwide", desc: "Ships in 24 hours" },
            { icon: Sparkles, label: "Hand-picked", desc: "Curated by parents" },
          ].map(t => (
            <div key={t.label} className="bg-card rounded-3xl p-6 shadow-soft hover:shadow-card transition-shadow">
              <t.icon className="h-8 w-8 text-primary-foreground/70 mb-3" />
              <p className="font-display font-semibold">{t.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 mt-20">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-10">Loved by little readers <span className="inline-block animate-[float_3s_ease-in-out_infinite]">💛</span></h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { name: "Mariel S.", text: "My 4-year-old asks for a new LittleReads book every bedtime. The illustrations are stunning and the stories feel handmade.", role: "Mom of two" },
            { name: "Jericho R.", text: "Fast delivery, beautiful packaging, and the bookmark inside made my daughter's day. We're customers for life.", role: "Dad in Cebu" },
            { name: "Teacher Anne", text: "I order classroom sets here. The learning category picks are gold for early readers.", role: "Grade 1 Teacher" },
          ].map(t => (
            <div key={t.name} className="bg-card rounded-3xl p-7 shadow-soft hover:-translate-y-1 transition-transform">
              <div className="flex gap-0.5 mb-3">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-butter stroke-butter" />)}</div>
              <p className="text-sm leading-relaxed text-foreground/80">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-peach grid place-items-center font-display font-bold">{t.name[0]}</div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
