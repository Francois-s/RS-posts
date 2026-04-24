import { useState, useEffect } from 'react';
import axios from 'axios';

function Bar({ used, max, color }) {
  const pct = Math.min(100, Math.round((used / max) * 100));
  const barColor =
    pct >= 95 ? 'bg-red-500' : pct >= 85 ? 'bg-yellow-400' : `bg-${color}-400`;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500">
        <span>{used} / {max}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function QuotaBadge() {
  const [quotas, setQuotas] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const load = () => axios.get('/api/quota').then(r => setQuotas(r.data)).catch(() => {});
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  if (!quotas) return null;

  const geminiPct = Math.round((quotas.gemini.daily.used / quotas.gemini.daily.max) * 100);
  const tavilyPct = Math.round((quotas.tavily.monthly.used / quotas.tavily.monthly.max) * 100);
  const maxPct = Math.max(geminiPct, tavilyPct);
  const dotColor = maxPct >= 95 ? 'bg-red-500' : maxPct >= 85 ? 'bg-yellow-400' : 'bg-green-400';

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 bg-white border border-gray-200 shadow-lg rounded-xl px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
      >
        <span className={`w-2 h-2 rounded-full ${dotColor} animate-pulse`} />
        Quotas API
      </button>

      {open && (
        <div className="absolute bottom-12 right-0 w-64 bg-white border border-gray-200 shadow-xl rounded-2xl p-4 space-y-4">
          <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Consommation API</p>

          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-600">Gemini — Journalier</p>
            <Bar used={quotas.gemini.daily.used} max={quotas.gemini.daily.max} color="blue" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-600">Gemini — Par minute</p>
            <Bar used={quotas.gemini.perMinute.used} max={quotas.gemini.perMinute.max} color="purple" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-600">Tavily — Mensuel</p>
            <Bar used={quotas.tavily.monthly.used} max={quotas.tavily.monthly.max} color="green" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-600">Pollinations — Illimité</p>
            <div className="text-xs text-green-600 font-medium">✓ Gratuit & illimité</div>
          </div>

          <p className="text-xs text-gray-400 pt-1 border-t border-gray-100">
            Mis à jour toutes les 30s
          </p>
        </div>
      )}
    </div>
  );
}
