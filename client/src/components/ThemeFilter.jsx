const COLOR_MAP = {
  purple: 'bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-50',
  blue:   'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-50',
  green:  'bg-green-100 text-green-700 border-green-200 hover:bg-green-50',
  pink:   'bg-pink-100 text-pink-700 border-pink-200 hover:bg-pink-50',
  red:    'bg-red-100 text-red-700 border-red-200 hover:bg-red-50',
  yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-50',
  orange: 'bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-50',
  teal:   'bg-teal-100 text-teal-700 border-teal-200 hover:bg-teal-50',
  gray:   'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-50',
};

const ACTIVE_COLOR_MAP = {
  purple: 'bg-purple-600 text-white border-purple-600',
  blue:   'bg-blue-600 text-white border-blue-600',
  green:  'bg-green-600 text-white border-green-600',
  pink:   'bg-pink-600 text-white border-pink-600',
  red:    'bg-red-600 text-white border-red-600',
  yellow: 'bg-yellow-500 text-white border-yellow-500',
  orange: 'bg-orange-500 text-white border-orange-500',
  teal:   'bg-teal-600 text-white border-teal-600',
  gray:   'bg-gray-600 text-white border-gray-600',
};

export default function ThemeFilter({ themes, selected, onChange }) {
  function toggle(key) {
    if (selected.includes(key)) {
      if (selected.length === 1) return; // keep at least one
      onChange(selected.filter(k => k !== key));
    } else {
      onChange([...selected, key]);
    }
  }

  function selectAll() {
    onChange(Object.keys(themes));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">Thématiques</p>
        <button onClick={selectAll} className="text-xs text-brand-600 hover:underline">
          Tout sélectionner
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(themes).map(([key, theme]) => {
          const active = selected.includes(key);
          const base = 'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium cursor-pointer transition-all duration-150 select-none';
          const colorClass = active ? ACTIVE_COLOR_MAP[theme.color] : COLOR_MAP[theme.color];
          return (
            <button key={key} onClick={() => toggle(key)} className={`${base} ${colorClass}`}>
              <span>{theme.icon}</span>
              {theme.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
