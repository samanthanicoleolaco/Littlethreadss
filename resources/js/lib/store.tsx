import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'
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
  phone?: string;
  address?: string;
  sex?: string;
  token?: string;
  created_at?: string;
}

interface StoreState {
  cart: CartItem[]
  favorites: string[]
  user: User | null
  addToCart: (book: Book, qty?: number) => void
  removeFromCart: (bookId: string) => void
  setQty: (bookId: string, qty: number) => void
  clearCart: () => void
  toggleFav: (bookId: string) => void
  setUser: (user: User | null) => void
  cartTotal: number
}

const applyAuthToken = (token?: string) => {
  if (token) {
    axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete axios.defaults.headers.common.Authorization;
  }
};

const persistEmptyCart = () => {
  if (typeof window === 'undefined') return;

  try {
    const raw = window.localStorage.getItem('littlereads-storage');
    if (!raw) return;

    const stored = JSON.parse(raw);
    window.localStorage.setItem('littlereads-storage', JSON.stringify({
      ...stored,
      state: {
        ...stored.state,
        cart: [],
      },
    }));
  } catch {
    // Zustand state is already cleared; this only protects the persisted copy.
  }
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      favorites: [],
      user: null,
      setUser: (user) => {
        applyAuthToken(user?.token);
        set({ user });
      },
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
      clearCart: () => {
        set({ cart: [] });
        persistEmptyCart();
      },
      toggleFav: (bookId) => set((state) => ({
        favorites: state.favorites.includes(bookId)
          ? state.favorites.filter(id => id !== bookId)
          : [...state.favorites, bookId]
      })),
      get cartTotal() {
        return get().cart.reduce((total, item) => total + (item.book.price * item.qty), 0)
      }
    }),
    {
      name: 'littlereads-storage',
      version: 2,
      migrate: (persistedState: any) => {
        if (persistedState?.user && !persistedState.user.token) {
          return { ...persistedState, user: null };
        }

        return persistedState;
      },
      onRehydrateStorage: () => (state) => {
        applyAuthToken(state?.user?.token);
      },
    }
  )
)

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};
