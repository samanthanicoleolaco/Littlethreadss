import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { peso, Book } from "../lib/books";
import { BookCard } from "../components/BookCard";
import axios from "axios";
import { useStore } from "../lib/store";
import { Star, Heart, Minus, Plus, ShieldCheck, Truck, RefreshCw, ChevronRight, BookOpen } from "lucide-react";
import { cn } from "../lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/product/$id")({
  loader: async ({ params }) => {
    try {
      const res = await axios.get(`/api/books/${params.id}`);
      const b = res.data;
      const book: Book = {
        ...b,
        id: String(b.id),
        cover: b.image_path || '',
        price: parseFloat(b.price),
        rating: b.rating ?? 5,
        reviews: b.reviews ?? 0,
        ageGroup: b.age_group_category || '4–6',
        learning: b.learning_category || 'Reading',
        stock: b.stock_quantity ?? 0,
        description: b.description || '',
        genre: b.genre || '',
      };

      const relatedRes = await axios.get('/api/books');
      let related: Book[] = relatedRes.data.data.map((x: any) => ({
        ...x,
        id: String(x.id),
        cover: x.image_path || '',
        price: parseFloat(x.price),
        rating: x.rating ?? 5,
        reviews: x.reviews ?? 0,
        ageGroup: x.age_group_category || '4–6',
        learning: x.learning_category || 'Reading',
        stock: x.stock_quantity ?? 0,
        description: x.description || '',
        genre: x.genre || '',
      }));
      related = related
        .filter(x => x.id !== book.id && (x.genre === book.genre || x.ageGroup === book.ageGroup))
        .slice(0, 4);

      // If no genre match, fall back to any other books
      if (related.length === 0) {
        related = relatedRes.data.data
          .filter((x: any) => String(x.id) !== book.id)
          .slice(0, 4)
          .map((x: any) => ({
            ...x,
            id: String(x.id),
            cover: x.image_path || '',
            price: parseFloat(x.price),
            rating: x.rating ?? 5,
            reviews: x.reviews ?? 0,
            ageGroup: x.age_group_category || '4–6',
            learning: x.learning_category || 'Reading',
            stock: x.stock_quantity ?? 0,
            description: x.description || '',
            genre: x.genre || '',
          }));
      }

      return { book, related };
    } catch {
      throw notFound();
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.book.title} — LittleReads` : "Book" },
      { name: "description", content: loaderData?.book.description ?? "" },
      { property: "og:image", content: loaderData?.book.cover ?? "" },
    ],
  }),
  notFoundComponent: () => (
    <div className="p-20 text-center">
      <p className="font-display text-2xl font-bold">Book not found</p>
      <Link to="/search" search={{ q: "" }} className="mt-4 inline-flex h-11 px-6 items-center rounded-full bg-sky-500 text-white font-bold text-sm">
        Browse books
      </Link>
    </div>
  ),
  errorComponent: () => <div className="p-20 text-center">Something went wrong.</div>,
  component: ProductPage,
});

function ProductPage() {
  const { book, related } = Route.useLoaderData();
  const { addToCart, favorites, toggleFav, user } = useStore();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [imgError, setImgError] = useState(false);
  const fav = favorites.includes(book.id);

  const setSafe = (n: number) => setQty(Math.max(1, Math.min(book.stock > 0 ? Math.min(100, book.stock) : 100, n)));

  const requireAuth = (action: () => void) => {
    if (!user) {
      toast.error("Sign in required", {
        description: "Please log in to add books to your cart or favorites.",
        action: { label: "Sign In", onClick: () => navigate({ to: "/auth" }) },
      });
      return;
    }
    action();
  };

  const handleAddToCart = () =>
    requireAuth(() => {
      addToCart(book, qty);
      toast.success(`${qty}× "${book.title}" added to cart!`);
    });

  const handleToggleFav = () =>
    requireAuth(() => {
      toggleFav(book.id);
      toast(fav ? "Removed from favorites" : "Saved to favorites!", {
        icon: <Heart className={cn("h-4 w-4", fav ? "" : "fill-red-500 stroke-red-500")} />,
      });
    });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-8">
        <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/search" search={{ q: "" }} className="hover:text-foreground transition-colors">Books</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold line-clamp-1">{book.title}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-14">
        {/* Book Cover */}
        <div className="bg-gradient-to-br from-sky-50 to-emerald-50 rounded-[2rem] p-8 md:p-12 shadow-card flex items-center justify-center">
          {book.cover && !imgError ? (
            <img
              src={book.cover}
              alt={book.title}
              onError={() => setImgError(true)}
              className="w-full max-w-xs mx-auto aspect-[3/4] object-cover rounded-2xl shadow-lift"
            />
          ) : (
            <div className="w-full max-w-xs mx-auto aspect-[3/4] rounded-2xl bg-sky-100 flex flex-col items-center justify-center gap-4 shadow-lift">
              <BookOpen className="h-16 w-16 text-sky-300" />
              <p className="text-sm font-semibold text-sky-400 text-center px-4">{book.title}</p>
            </div>
          )}
        </div>

        {/* Book Details */}
        <div className="flex flex-col">
          {/* Badge */}
          {book.badge && (
            <span className="inline-block self-start px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-wide mb-4">
              {book.badge}
            </span>
          )}

          <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight text-slate-900">{book.title}</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            by <span className="text-foreground font-semibold">{book.author}</span>
          </p>

          {/* Rating */}
          <div className="flex items-center gap-3 mt-5">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={cn("h-4 w-4", i < Math.round(book.rating) ? "fill-amber-400 stroke-amber-400" : "stroke-slate-200")} />
              ))}
            </div>
            <span className="text-sm font-bold text-slate-700">{book.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">· {book.reviews} reviews</span>
          </div>

          {/* Price */}
          <div className="mt-6 flex items-end gap-3">
            <p className="font-display text-5xl font-bold text-sky-600">{peso(book.price)}</p>
            {book.oldPrice && <p className="text-lg text-muted-foreground line-through pb-2">{peso(book.oldPrice)}</p>}
          </div>

          {/* Description */}
          {book.description && (
            <p className="mt-5 text-foreground/80 leading-relaxed text-sm">{book.description}</p>
          )}

          {/* Tags */}
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-sky-50 border border-sky-100 text-sky-700 text-xs font-semibold">Ages {book.ageGroup}</span>
            {book.genre && <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold">{book.genre}</span>}
            {book.learning && <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-100 text-amber-700 text-xs font-semibold">{book.learning}</span>}
          </div>

          {/* Stock */}
          <p className="mt-5 text-sm">
            {book.stock > 0
              ? <><span className="font-semibold text-emerald-600">In stock:</span> <span className="text-muted-foreground">{book.stock} copies available</span></>
              : <span className="font-semibold text-red-500">Out of stock</span>
            }
          </p>

          {/* Quantity Selector */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center bg-white rounded-full border border-slate-200 h-12 shadow-sm">
              <button
                onClick={() => setSafe(qty - 1)}
                className="w-12 h-12 grid place-items-center hover:bg-sky-50 rounded-l-full transition-colors text-slate-600"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                value={qty}
                onChange={e => setSafe(+e.target.value || 1)}
                className="w-14 text-center bg-transparent outline-none font-bold text-slate-800"
              />
              <button
                onClick={() => setSafe(qty + 1)}
                className="w-12 h-12 grid place-items-center hover:bg-sky-50 rounded-r-full transition-colors text-slate-600"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">Max 100 per order</p>
          </div>

          {/* CTA Buttons */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={book.stock === 0}
              className={cn(
                "flex-1 h-14 rounded-full font-bold text-sm transition-all shadow-md",
                book.stock > 0
                  ? "bg-[#0EA5E9] text-white hover:bg-[#0284C7] hover:scale-[1.02] active:scale-[0.98]"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              )}
            >
              {book.stock > 0 ? "Add to cart" : "Out of stock"}
            </button>
            <button
              onClick={handleToggleFav}
              className={cn(
                "w-14 h-14 grid place-items-center rounded-full border-2 transition-all shadow-sm",
                fav
                  ? "bg-red-50 border-red-400 text-red-500"
                  : "bg-white border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-400"
              )}
            >
              <Heart className={cn("h-5 w-5 transition-all", fav && "fill-current")} />
            </button>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: ShieldCheck, label: "Safe payment", color: "text-emerald-500" },
              { icon: Truck, label: "Fast shipping", color: "text-sky-500" },
              { icon: RefreshCw, label: "7-day returns", color: "text-amber-500" },
            ].map(x => (
              <div key={x.label} className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
                <x.icon className={cn("h-5 w-5 mx-auto mb-1.5", x.color)} />
                <p className="text-xs font-semibold text-slate-600">{x.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Related Books */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-3xl font-bold mb-6 text-slate-800">You may also love</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((b: Book) => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}
    </div>
  );
}
