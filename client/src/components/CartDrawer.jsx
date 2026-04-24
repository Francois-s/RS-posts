import { useNavigate } from 'react-router-dom';

export default function CartDrawer({ cart, onRemove }) {
  const navigate = useNavigate();

  if (cart.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-2xl px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto flex-1 min-w-0">
          <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">
            {cart.length} article{cart.length > 1 ? 's' : ''} sélectionné{cart.length > 1 ? 's' : ''}
          </span>
          <div className="flex gap-2 overflow-x-auto">
            {cart.map(a => (
              <div key={a.id} className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-700 whitespace-nowrap">
                <span>{a.themeIcon}</span>
                <span className="max-w-[120px] truncate">{a.title}</span>
                <button
                  onClick={() => onRemove(a.id)}
                  className="text-gray-400 hover:text-red-500 ml-0.5 transition-colors"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
        <button
          onClick={() => navigate('/generate')}
          className="btn-primary whitespace-nowrap"
        >
          Générer les posts →
        </button>
      </div>
    </div>
  );
}
