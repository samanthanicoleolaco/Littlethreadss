import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { Book, peso } from "../lib/books";
import { useStore } from "../lib/store";
import { cn } from "../lib/utils";
import { toast } from "sonner";

interface BookCardProps {
  book: Book;
  className?: string;
}

export function BookCard({ book, className }: BookCardProps) {
  const { addToCart, favorites, toggleFav, user } = useStore();
  const isFav = favorites.includes(book.id);

  const checkAuth = (action: () => void) => {
    if (!user) {
      toast.error("Sign in required", {
        description: "Please log in to your account to buy books or save favorites.",
        action: {
          label: "Sign In",
          onClick: () => window.location.href = "/auth"
        }
      });
      return;
    }
    action();
  };

  return (
    <div className={cn("group relative bg-card rounded-[2rem] p-4 shadow-soft hover:shadow-card transition-all duration-500 hover:-translate-y-1", className)}>
      <Link to="/product/$id" params={{ id: book.id }} className="block aspect-[3/4] overflow-hidden rounded-2xl mb-4 relative">
        <img 
          src={book.cover} 
          alt={book.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {book.badge && (
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-butter/90 backdrop-blur text-[10px] font-bold uppercase tracking-wider shadow-soft">
            {book.badge}
          </div>
        )}
      </Link>
      
      <button 
        onClick={() => checkAuth(() => {
          toggleFav(book.id);
          toast(isFav ? "Removed from favorites" : "Added to favorites", {
            icon: <Heart className={cn("h-4 w-4", isFav ? "" : "fill-destructive stroke-destructive")} />
          });
        })}
        className={cn(
          "absolute top-6 right-6 w-10 h-10 rounded-full backdrop-blur grid place-items-center transition-all duration-300 shadow-soft opacity-0 group-hover:opacity-100",
          isFav ? "bg-destructive text-destructive-foreground" : "bg-card/80 text-foreground hover:bg-card"
        )}
      >
        <Heart className={cn("h-4 w-4", isFav && "fill-current")} />
      </button>

      <div className="px-1">
        <div className="flex items-center gap-1.5 mb-1">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={cn("h-3 w-3", i < Math.round(book.rating) ? "fill-butter stroke-butter" : "stroke-muted-foreground/30")} />
            ))}
          </div>
          <span className="text-[10px] font-bold text-muted-foreground">{book.rating}</span>
        </div>
        
        <Link to="/product/$id" params={{ id: book.id }}>
          <h3 className="font-display font-bold text-base leading-tight line-clamp-2 group-hover:text-gradient transition-all">{book.title}</h3>
        </Link>
        <p className="text-xs text-muted-foreground mt-1 mb-3">by {book.author}</p>
        
        <div className="flex items-center justify-between gap-2 mt-auto">
          <p className="font-display font-bold text-lg">{peso(book.price)}</p>
          <button 
            onClick={() => checkAuth(() => {
              addToCart(book);
              toast.success("Added to cart", {
                description: book.title,
                icon: <ShoppingBag className="h-4 w-4" />
              });
            })}
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-soft hover:scale-110 transition-transform active:scale-95"
          >
            <PlusIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function PlusIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}
