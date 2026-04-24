import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function PostResult({ result, onRegenerate, loading }) {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  function copy() {
    navigator.clipboard.writeText(result.postText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="card overflow-hidden">
      {/* Article header */}
      <div className="px-5 pt-5 pb-3 border-b border-gray-50">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm">{result.article.themeIcon}</span>
          <span className="text-xs font-medium text-gray-500">{result.article.themeLabel}</span>
        </div>
        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{result.article.title}</h3>
      </div>

      {result.success ? (
        <div className="p-5 space-y-4">
          {/* Generated image */}
          <div className="rounded-xl overflow-hidden bg-gray-100 aspect-video">
            {!imgError ? (
              <img
                src={result.imageUrl}
                alt="Illustration générée"
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                Image non disponible
              </div>
            )}
          </div>
          {result.imagePrompt && (
            <p className="text-xs text-gray-400 italic">Prompt image : {result.imagePrompt}</p>
          )}

          {/* LinkedIn post text */}
          <div className="bg-gray-50 rounded-xl p-4">
            <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
              {result.postText}
            </pre>
          </div>

          {/* Actions */}
          <div className="flex gap-2 flex-wrap">
            <button onClick={copy} className="btn-secondary flex items-center gap-1.5 text-sm">
              {copied ? '✓ Copié !' : '📋 Copier le post'}
            </button>
            <a
              href={result.article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-sm"
            >
              🔗 Source
            </a>
            <button
              onClick={() => onRegenerate(result.article)}
              disabled={loading}
              className="btn-secondary text-sm flex items-center gap-1.5"
            >
              {loading ? (
                <span className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              ) : '🔄'} Régénérer
            </button>
          </div>
        </div>
      ) : (
        <div className="p-5">
          <div className="bg-red-50 rounded-xl p-4 text-sm text-red-700">
            ❌ Erreur : {result.error}
          </div>
          <button
            onClick={() => onRegenerate(result.article)}
            disabled={loading}
            className="mt-3 btn-secondary text-sm"
          >
            Réessayer
          </button>
        </div>
      )}
    </div>
  );
}

export default function GeneratePage({ cart, onRemoveFromCart, onClearCart }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  async function generateAll() {
    if (cart.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('/api/posts/generate-batch', { articles: cart });
      setResults(res.data.results);
    } catch (err) {
      if (err.response?.data?.quotaExceeded) {
        setError(`⛔ ${err.response.data.error}`);
      } else {
        setError('Erreur lors de la génération. Vérifiez vos clés API.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function regenerate(article) {
    setLoadingId(article.id);
    try {
      const res = await axios.post('/api/posts/generate', { article });
      setResults(prev =>
        prev.map(r => r.article.id === article.id ? { ...res.data, article, success: true } : r)
      );
    } catch (err) {
      setResults(prev =>
        prev.map(r =>
          r.article.id === article.id
            ? { article, success: false, error: err.response?.data?.error || err.message }
            : r
        )
      );
    } finally {
      setLoadingId(null);
    }
  }

  if (cart.length === 0 && results.length === 0) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="text-5xl">🛒</div>
        <h2 className="text-xl font-semibold text-gray-900">Panier vide</h2>
        <p className="text-gray-500">Sélectionnez des articles depuis la page Actualités.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          ← Retour aux actualités
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">Générer les posts LinkedIn</h1>
          <p className="text-gray-500 text-sm mt-1">
            {cart.length > 0
              ? `${cart.length} article${cart.length > 1 ? 's' : ''} sélectionné${cart.length > 1 ? 's' : ''} — 2 appels Gemini par post`
              : `${results.length} post${results.length > 1 ? 's' : ''} généré${results.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex gap-2">
          {results.length > 0 && (
            <button onClick={() => navigate('/')} className="btn-secondary text-sm">
              ← Actualités
            </button>
          )}
          {cart.length > 0 && (
            <button
              onClick={generateAll}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Génération en cours…
                </>
              ) : (
                `✨ Générer ${cart.length} post${cart.length > 1 ? 's' : ''}`
              )}
            </button>
          )}
        </div>
      </div>

      {/* Quota info */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 flex items-start gap-2">
        <span className="mt-0.5">ℹ️</span>
        <div>
          <strong>Consommation estimée :</strong> {cart.length * 2} appels Gemini (post + prompt image par article).
          Les images sont générées par Pollinations.ai (gratuit, illimité).
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Cart preview (before generation) */}
      {results.length === 0 && cart.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cart.map(article => (
            <div key={article.id} className="card p-4 flex items-start gap-3">
              <span className="text-2xl">{article.themeIcon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-1">{article.themeLabel}</p>
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{article.title}</p>
              </div>
              <button
                onClick={() => onRemoveFromCart(article.id)}
                className="text-gray-300 hover:text-red-500 transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">{results.length} post{results.length > 1 ? 's' : ''} généré{results.length > 1 ? 's' : ''}</p>
            <button onClick={onClearCart} className="text-xs text-gray-400 hover:text-gray-600">
              Vider le panier
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {results.map(result => (
              <PostResult
                key={result.article.id}
                result={result}
                onRegenerate={regenerate}
                loading={loadingId === result.article.id}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
