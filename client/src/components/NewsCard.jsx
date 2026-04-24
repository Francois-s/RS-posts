const COLOR_MAP = {
  purple: { bg: 'bg-purple-50', badge: 'bg-purple-100 text-purple-700', check: 'bg-purple-600' },
  blue:   { bg: 'bg-blue-50',   badge: 'bg-blue-100 text-blue-700',     check: 'bg-blue-600' },
  green:  { bg: 'bg-green-50',  badge: 'bg-green-100 text-green-700',   check: 'bg-green-600' },
  pink:   { bg: 'bg-pink-50',   badge: 'bg-pink-100 text-pink-700',     check: 'bg-pink-600' },
  red:    { bg: 'bg-red-50',    badge: 'bg-red-100 text-red-700',       check: 'bg-red-600' },
  yellow: { bg: 'bg-yellow-50', badge: 'bg-yellow-100 text-yellow-700', check: 'bg-yellow-500' },
  orange: { bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700', check: 'bg-orange-500' },
  teal:   { bg: 'bg-teal-50',   badge: 'bg-teal-100 text-teal-700',     check: 'bg-teal-600' },
  gray:   { bg: 'bg-gray-50',   badge: 'bg-gray-100 text-gray-700',     check: 'bg-gray-600' },
};

export default function NewsCard({ article, inCart, onAdd, onRemove }) {
  const colors = COLOR_MAP[article.themeColor] || COLOR_MAP.gray;
  const date = article.publishedDate
    ? new Date(article.publishedDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
    : null;

  return (
    <div className={`card p-5 flex flex-col gap-3 relative ${inCart ? 'ring-2 ring-brand-500' : ''}`}>
      {inCart && (
        <div className="absolute top-3 right-3 w-6 h-6 bg-brand-500 rounded-full flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      <div className="flex items-center gap-2">
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${colors.badge}`}>
          {article.themeIcon} {article.themeLabel}
        </span>
        {date && <span className="text-xs text-gray-400">{date}</span>}
      </div>

      <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-3">
        {article.title}
      </h3>

      {article.content && (
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
          {article.content}
        </p>
      )}

      <div className="flex items-center justify-between pt-1 mt-auto">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-brand-600 hover:underline truncate max-w-[60%]"
        >
          Lire l'article →
        </a>

        {inCart ? (
          <button
            onClick={() => onRemove(article.id)}
            className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
          >
            Retirer
          </button>
        ) : (
          <button
            onClick={() => onAdd(article)}
            className="text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white px-3 py-1.5 rounded-lg transition-colors"
          >
            + Ajouter
          </button>
        )}
      </div>
    </div>
  );
}
