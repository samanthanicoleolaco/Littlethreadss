import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useState, useEffect } from "react";
import { Book } from "../lib/books";
import { BookCard } from "../components/BookCard";
import axios from "axios";
import { SlidersHorizontal, ChevronRight } from "lucide-react";
import { cn } from "../lib/utils";

const schema = z.object({
  q: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(schema),
  head: () => ({ meta: [{ title: "Search — LittleReads" }, { name: "description", content: "Browse children's books by age, genre, and learning category." }] }),
  component: SearchPage,
});

const AGE = ["0-3", "4-6", "7-9", "10-12"] as const;
const GENRE = ["Adventure", "Bedtime Stories", "Educational", "Fantasy", "Nature"] as const;
const LEARN = ["Reading", "Math", "Science", "Imagination", "Emotions"] as const;

function FilterGroup({ title, opts, sel, onTog }: { title: string; opts: readonly string[]; sel: string[]; onTog: (v: string) => void }) {
  return (
    <div className="border-b border-border/60 pb-5 mb-5 last:border-0">
      <p className="font-display font-semibold mb-3">{title}</p>
      <div className="flex flex-wrap gap-2">
        {opts.map(o => (
          <button key={o} onClick={() => onTog(o)} className={cn(
            "px-3 py-1.5 rounded-full text-xs font-semibold border transition-all",
            sel.includes(o) ? "bg-primary border-primary text-primary-foreground shadow-soft" : "bg-card border-border hover:border-primary"
          )}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function SearchPage() {
  const { q } = Route.useSearch();
  const [age, setAge] = useState<string[]>([]);
  const [genre, setGenre] = useState<string[]>([]);
  const [learn, setLearn] = useState<string[]>([]);
  const [price, setPrice] = useState(10000);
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

  const tog = (s: string[], v: string, set: (x: string[]) => void) => set(s.includes(v) ? s.filter(x => x !== v) : [...s, v]);

  const results = books.filter((b: Book) => {
    const qx = q.toLowerCase().trim();
    if (qx && !b.title.toLowerCase().includes(qx) && !b.author.toLowerCase().includes(qx) && !b.genre.toLowerCase().includes(qx) && !b.learning.toLowerCase().includes(qx) && !b.ageGroup.includes(qx)) return false;
    if (age.length && !age.includes(b.ageGroup)) return false;
    if (genre.length && !genre.includes(b.genre)) return false;
    if (learn.length && !learn.includes(b.learning)) return false;
    if (b.price > price) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold">Search</span>
      </nav>
      <h1 className="font-display text-3xl font-bold mb-1">{q ? `Results for "${q}"` : "All books"}</h1>
      <p className="text-sm text-muted-foreground mb-8">{results.length} books found</p>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        <aside className="bg-card rounded-3xl p-6 shadow-soft h-fit lg:sticky lg:top-28">
          <div className="flex items-center gap-2 mb-5">
            <SlidersHorizontal className="h-4 w-4" />
            <p className="font-display font-bold">Filters</p>
          </div>
          <FilterGroup title="Age group" opts={AGE} sel={age} onTog={v => tog(age, v, setAge)} />
          <FilterGroup title="Genre" opts={GENRE} sel={genre} onTog={v => tog(genre, v, setGenre)} />
          <FilterGroup title="Learning" opts={LEARN} sel={learn} onTog={v => tog(learn, v, setLearn)} />
          <div>
            <p className="font-display font-semibold mb-3">Max price: <span className="text-primary-foreground/80">₱{price.toLocaleString()}</span></p>
            <input type="range" min={100} max={10000} step={100} value={price} onChange={e => setPrice(+e.target.value)} className="w-full accent-primary" />
          </div>
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="bg-card rounded-3xl p-12 text-center shadow-soft">
              <p className="font-display text-xl font-semibold">No books match your filters</p>
              <p className="text-sm text-muted-foreground mt-2">Try clearing some filters or searching another keyword.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {results.map((b: Book) => <BookCard key={b.id} book={b} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
