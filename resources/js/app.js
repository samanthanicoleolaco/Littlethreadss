import './bootstrap';
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import ShoppingCart from 'lucide-react/dist/esm/icons/shopping-cart';
import BookOpen from 'lucide-react/dist/esm/icons/book-open';
import Search from 'lucide-react/dist/esm/icons/search';
import Heart from 'lucide-react/dist/esm/icons/heart';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import Star from 'lucide-react/dist/esm/icons/star';

const BOOKS = [
  {
    id: 1,
    title: "The Boy Who Caught a Star",
    author: "Leo Night",
    price: "₱349",
    image: "/book_cover_starry_night_1777737506405.png",
    rating: 4.9
  },
  {
    id: 2,
    title: "Forest Secret Tea Party",
    author: "Bunny Bloom",
    price: "₱299",
    image: "/book_cover_forest_friends_1777737528253.png",
    rating: 4.8
  },
  {
    id: 3,
    title: "Magic in the Garden",
    author: "Flora Green",
    price: "₱399",
    image: "/book_cover_abc_1777731547141.png",
    rating: 5.0
  }
];

function App() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="app-wrapper">
      <nav className={`nav-bar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-content">
          <a href="#" className="logo">
            <BookOpen size={32} />
            <span>LittleReads</span>
          </a>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
            <Search size={20} className="icon-btn" />
            <Heart size={20} className="icon-btn" />
            <div style={{ position: 'relative' }}>
              <ShoppingCart size={20} className="icon-btn" />
              <span style={{ 
                position: 'absolute', top: -8, right: -8, 
                background: 'var(--p-pink)', color: 'white', 
                fontSize: '10px', padding: '2px 6px', borderRadius: 10 
              }}>2</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="container">
        <section className="hero">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="hero-badge">Curated with love</span>
            <h1>Where stories <br />come to life.</h1>
            <p>Discover a hand-picked collection of children's books that inspire imagination and nurture a lifelong love for reading.</p>
            <button style={{ 
              padding: '1.2rem 3rem', borderRadius: 99, 
              background: 'var(--text-main)', color: 'white', 
              border: 'none', fontWeight: 700, fontSize: '1.1rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', 
              gap: '1rem', margin: '0 auto' 
            }}>
              Explore Collection <ArrowRight size={20} />
            </button>
          </motion.div>
        </section>

        <section className="books-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
            <div>
              <h2 style={{ fontSize: '2.5rem' }}>Weekly Favorites</h2>
              <p style={{ color: 'var(--text-muted)' }}>Stories our little readers are loving right now.</p>
            </div>
            <a href="#" style={{ color: 'var(--p-pink)', fontWeight: 700, textDecoration: 'none' }}>View All</a>
          </div>

          <div className="books-grid">
            {BOOKS.map((book, i) => (
              <motion.div 
                key={book.id}
                className="book-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 + 0.5 }}
              >
                <div className="cover-wrapper">
                  <img src={book.image} alt={book.title} />
                </div>
                <h3>{book.title}</h3>
                <div className="author">{book.author}</div>
                <div className="price-row">
                  <span className="price">{book.price}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.8rem', fontWeight: 700 }}>
                    <Star size={14} fill="gold" stroke="gold" /> {book.rating}
                  </div>
                  <button className="buy-btn">
                    <ShoppingCart size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ padding: '80px 0', borderTop: '1px solid #eee', textAlign: 'center' }}>
        <div className="container">
          <div className="logo" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
            <BookOpen size={40} />
            <span style={{ fontSize: '2rem' }}>LittleReads</span>
          </div>
          <p style={{ color: 'var(--text-muted)', maxWidth: 400, margin: '0 auto 2rem' }}>
            The Philippines' most loved children's bookstore. Delivering magic since 2026.
          </p>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            © 2026 LittleReads. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

const container = document.getElementById('app');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
