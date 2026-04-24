import { Routes, Route } from 'react-router-dom';
import { useState } from 'react';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import GeneratePage from './pages/GeneratePage.jsx';

export default function App() {
  const [cart, setCart] = useState([]);

  function addToCart(article) {
    setCart(prev =>
      prev.find(a => a.id === article.id) ? prev : [...prev, article]
    );
  }

  function removeFromCart(articleId) {
    setCart(prev => prev.filter(a => a.id !== articleId));
  }

  function clearCart() {
    setCart([]);
  }

  return (
    <Layout cartCount={cart.length}>
      <Routes>
        <Route
          path="/"
          element={<HomePage cart={cart} onAddToCart={addToCart} onRemoveFromCart={removeFromCart} />}
        />
        <Route
          path="/generate"
          element={<GeneratePage cart={cart} onRemoveFromCart={removeFromCart} onClearCart={clearCart} />}
        />
      </Routes>
    </Layout>
  );
}
