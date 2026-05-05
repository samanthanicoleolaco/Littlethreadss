import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useStore } from "../../lib/store";
import { Book } from "../../lib/books";
import { BookCard } from "../../components/BookCard";
import axios from "axios";
import { Heart, ChevronRight, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "My Favorites — LittleReads" }] }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favorites } = useStore();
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

  const favBooks = books.filter(b => favorites.includes(b.id));

  return (
    <div className="min-h-screen bg-[#F0F9FF] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-sky-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <nav className="flex items-center gap-1 text-xs text-slate-400 mb-3">
            <Link to="/" className="hover:text-sky-500 transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-700 font-semibold">My Favorites</span>
          </nav>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0EA5E9] grid place-items-center">
              <Heart className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold text-slate-800">My Favorites</h1>
              <p className="text-slate-500 text-sm mt-0.5">{favBooks.length} {favBooks.length === 1 ? 'book' : 'books'} saved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {favBooks.length === 0 ? (
          <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center py-24">
            <div className="w-20 h-20 rounded-full bg-sky-50 grid place-items-center mx-auto mb-6">
              <Heart className="h-10 w-10 text-sky-200" />
            </div>
            <p className="font-display text-2xl font-bold text-slate-800">No favorites yet</p>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
              Tap the heart icon on any book to save it here.
            </p>
            <Link
              to="/search"
              search={{ q: "" }}
              className="inline-flex items-center gap-2 mt-6 h-11 px-8 rounded-full bg-[#0EA5E9] text-white text-sm font-bold hover:bg-[#0284C7] transition-colors shadow-sm"
            >
              <ShoppingBag className="h-4 w-4" /> Browse Books
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {favBooks.map(b => <BookCard key={b.id} book={b} />)}
          </div>
        )}
      </div>
    </div>
  );
}
