import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useStore } from "../lib/store";
import { Book } from "../lib/books";
import { BookCard } from "../components/BookCard";
import axios from "axios";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/favorites")({
  head: () => ({ meta: [{ title: "Your favorites — LittleReads" }] }),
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

  if (favBooks.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <div className="w-24 h-24 mx-auto rounded-full bg-primary-soft grid place-items-center mb-6"><Heart className="h-10 w-10 text-destructive" /></div>
        <h1 className="font-display text-3xl font-bold">No favorites yet</h1>
        <p className="text-muted-foreground mt-2 mb-6">Save the stories that touch your heart.</p>
        <Link to="/search" search={{ q: "" }} className="inline-flex h-12 px-7 items-center rounded-full bg-primary text-primary-foreground font-bold shadow-lift hover:scale-105 transition-transform">Browse books</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-8">Your favorites</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {favBooks.map(b => <BookCard key={b.id} book={b} />)}
      </div>
    </div>
  );
}
