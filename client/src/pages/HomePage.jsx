import { useState, useEffect } from 'react';
import axios from 'axios';
import ThemeFilter from '../components/ThemeFilter.jsx';
import NewsCard from '../components/NewsCard.jsx';
import CartDrawer from '../components/CartDrawer.jsx';

const THEMES_DEFAULT = {
  ai_llm:           { label: 'IA & LLM',      icon: '🤖', color: 'purple' },
  web_dev:          { label: 'Web Dev',        icon: '💻', color: 'blue' },
  seo:              { label: 'SEO',            icon: '🔍', color: 'green' },
  design_ux:        { label: 'Design & UX',   icon: '🎨', color: 'pink' },
  cybersecurity:    { label: 'Cybersécurité', icon: '🔒', color: 'red' },
  no_code:          { label: 'No-Code',       icon: '⚡', color: 'yellow' },
  marketing_digital:{ label: 'Marketing',     icon: '📣', color: 'orange' },
  e_commerce:       { label: 'E-Commerce',    icon: '🛒', color: 'teal' },
};

export default function HomePage({ cart, onAddToCart, onRemoveFromCart }) {
  const [themes, setThemes] = useState(THEMES_DEFAULT);
  const [selectedThemes, setSelectedThemes] = useState(Object.keys(THEMES_DEFAULT));
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [quotaWarning, setQuotaWarning] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    axios.get('/api/news/themes').then(r => setThemes(r.data)).catch(() => {});
  }, []);

  async function fetchNews() {
    setLoading(true);
    setError(null);
    setQuotaWarning(null);
    try {
      const res = await axios.get('/api/news', {
        params: { themes: selectedThemes.join(',') },
      });
      const warning = res.headers['x-quota-warning'];
      if (warning) setQuotaWarning(warning);
      setArticles(res.data.articles);
    } catch (err) {
      if (err.response?.data?.quotaExceeded) {
        setError(`⛔ ${err.response.data.error}`);
      } else {
        setError('Erreur lors de la récupération des actualités. Vérifiez vos clés API.');
      }
    } finally {
      setLoading(false);
    }
  }

  const cartIds = new Set(cart.map(a => a.id));

  const displayed = activeFilter === 'all'
    ? articles
    : articles.filter(a => a.theme === activeFilter);

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Actualités de la semaine</h1>
          <p className="text-gray-500 text-sm mt-1">
            Sélectionnez vos thématiques puis récupérez les dernières actus tech.
          </p>
        </div>
        <button
          onClick={fetchNews}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Récupération…
            </>
          ) : (
            <>
              <span>🔄</span>
              {articles.length ? 'Actualiser' : 'Charger les actus'}
            </>
          )}
        </button>
      </div>

      {/* Theme filter */}
      <div className="card p-5">
        <ThemeFilter themes={themes} selected={selectedThemes} onChange={setSelectedThemes} />
      </div>

      {/* Warnings & errors */}
      {quotaWarning && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 text-sm text-yellow-800 flex items-center gap-2">
          <span>⚠️</span> {quotaWarning}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-800 flex items-center gap-2">
          <span>❌</span> {error}
        </div>
      )}

      {/* Sub-filter by theme (when articles loaded) */}
      {articles.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              activeFilter === 'all'
                ? 'bg-gray-800 text-white border-gray-800'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            Tous ({articles.length})
          </button>
          {Object.entries(themes)
            .filter(([key]) => articles.some(a => a.theme === key))
            .map(([key, t]) => {
              const count = articles.filter(a => a.theme === key).length;
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(activeFilter === key ? 'all' : key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    activeFilter === key
                      ? 'bg-gray-800 text-white border-gray-800'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {t.icon} {t.label} ({count})
                </button>
              );
            })}
        </div>
      )}

      {/* Articles grid */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card p-5 h-48 animate-pulse">
              <div className="h-3 bg-gray-100 rounded-full w-1/3 mb-4" />
              <div className="h-4 bg-gray-100 rounded-full w-full mb-2" />
              <div className="h-4 bg-gray-100 rounded-full w-4/5 mb-2" />
              <div className="h-3 bg-gray-100 rounded-full w-full mt-4" />
            </div>
          ))}
        </div>
      )}

      {!loading && displayed.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayed.map(article => (
            <NewsCard
              key={article.id}
              article={article}
              inCart={cartIds.has(article.id)}
              onAdd={onAddToCart}
              onRemove={onRemoveFromCart}
            />
          ))}
        </div>
      )}

      {!loading && articles.length === 0 && !error && (
        <div className="text-center py-20 text-gray-400 space-y-3">
          <div className="text-5xl">📰</div>
          <p className="text-lg font-medium">Aucune actualité chargée</p>
          <p className="text-sm">Cliquez sur "Charger les actus" pour récupérer les dernières nouvelles tech.</p>
        </div>
      )}

      <CartDrawer cart={cart} onRemove={onRemoveFromCart} />
    </div>
  );
}
