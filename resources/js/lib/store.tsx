import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Book } from './books'

interface CartItem {
  book: Book
  qty: number
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  profile_image?: string;
  created_at?: string;
}

interface StoreState {
  cart: CartItem[]
  favorites: string[]
  user: User | null
  addToCart: (book: Book, qty?: number) => void
  removeFromCart: (bookId: string) => void
  setQty: (bookId: string, qty: number) => void
  toggleFav: (bookId: string) => void
  setUser: (user: User | null) => void
  cartTotal: number
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      favorites: [],
      user: null,
      setUser: (user) => set({ user }),
      addToCart: (book, qty = 1) => set((state) => {
        const existing = state.cart.find(item => item.book.id === book.id);
        const newCart = existing
          ? state.cart.map(item => item.book.id === book.id ? { ...item, qty: item.qty + qty } : item)
          : [...state.cart, { book, qty }];
        return { cart: newCart }
      }),
      removeFromCart: (bookId) => set((state) => ({
        cart: state.cart.filter(item => item.book.id !== bookId)
      })),
      setQty: (bookId, qty) => set((state) => ({
        cart: qty <= 0 
          ? state.cart.filter(item => item.book.id !== bookId)
          : state.cart.map(item => item.book.id === bookId ? { ...item, qty } : item)
      })),
      toggleFav: (bookId) => set((state) => ({
        favorites: state.favorites.includes(bookId)
          ? state.favorites.filter(id => id !== bookId)
          : [...state.favorites, bookId]
      })),
      get cartTotal() {
        return get().cart.reduce((total, item) => total + (item.book.price * item.qty), 0)
      }
    }),
    { name: 'littlereads-storage' }
  )
)

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};
