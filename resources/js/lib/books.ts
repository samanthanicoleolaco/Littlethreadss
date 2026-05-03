export interface Book {
  id: string;
  title: string;
  author: string;
  price: number;
  oldPrice?: number;
  cover: string;
  rating: number;
  reviews: number;
  badge?: "Sale" | "New" | "Bestseller";
  genre: string;
  ageGroup: string;
  learning: string;
  stock: number;
  description: string;
}

export const BOOKS: Book[] = [];

export function peso(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
  }).format(amount);
}
