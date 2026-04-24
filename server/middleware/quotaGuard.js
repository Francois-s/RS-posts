import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const QUOTA_FILE = path.join(__dirname, '../data/quotas.json');

// Limits per provider
const LIMITS = {
  tavily: {
    monthly: { max: 1000, warn: 850, block: 970 },
  },
  gemini: {
    daily: { max: 1500, warn: 1300, block: 1480 },
    perMinute: { max: 15, warn: 12, block: 14 },
  },
  groq: {
    daily: { max: 14400, warn: 12000, block: 14000 },
  },
};

function loadQuotas() {
  try {
    if (!fs.existsSync(QUOTA_FILE)) return initQuotas();
    return JSON.parse(fs.readFileSync(QUOTA_FILE, 'utf8'));
  } catch {
    return initQuotas();
  }
}

function initQuotas() {
  const now = new Date();
  return {
    tavily: { monthly: 0, monthKey: `${now.getFullYear()}-${now.getMonth()}` },
    gemini: {
      daily: 0,
      dayKey: now.toISOString().slice(0, 10),
      minuteWindow: [],
    },
    groq: { daily: 0, dayKey: now.toISOString().slice(0, 10) },
  };
}

function saveQuotas(quotas) {
  fs.mkdirSync(path.dirname(QUOTA_FILE), { recursive: true });
  fs.writeFileSync(QUOTA_FILE, JSON.stringify(quotas, null, 2));
}

function resetIfNeeded(quotas) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const monthKey = `${now.getFullYear()}-${now.getMonth()}`;

  if (quotas.tavily.monthKey !== monthKey) {
    quotas.tavily = { monthly: 0, monthKey };
  }
  if (quotas.gemini.dayKey !== today) {
    quotas.gemini.daily = 0;
    quotas.gemini.dayKey = today;
    quotas.gemini.minuteWindow = [];
  }
  if (quotas.groq.dayKey !== today) {
    quotas.groq = { daily: 0, dayKey: today };
  }
  return quotas;
}

export function checkQuota(provider) {
  let quotas = resetIfNeeded(loadQuotas());
  const limits = LIMITS[provider];
  const q = quotas[provider];
  const now = Date.now();

  if (provider === 'tavily') {
    const used = q.monthly;
    if (used >= limits.monthly.block) {
      return { allowed: false, reason: `Quota Tavily mensuel atteint (${used}/${limits.monthly.max})` };
    }
    if (used >= limits.monthly.warn) {
      return { allowed: true, warning: `Attention : quota Tavily à ${used}/${limits.monthly.max} requêtes` };
    }
  }

  if (provider === 'gemini') {
    // Check per-minute window (sliding window, last 60s)
    const minute = 60 * 1000;
    q.minuteWindow = (q.minuteWindow || []).filter(ts => now - ts < minute);
    if (q.minuteWindow.length >= limits.perMinute.block) {
      return { allowed: false, reason: `Limite Gemini par minute atteinte (${q.minuteWindow.length}/${limits.perMinute.max}/min)` };
    }

    if (q.daily >= limits.daily.block) {
      return { allowed: false, reason: `Quota Gemini journalier atteint (${q.daily}/${limits.daily.max})` };
    }
    if (q.daily >= limits.daily.warn) {
      return { allowed: true, warning: `Attention : quota Gemini à ${q.daily}/${limits.daily.max} requêtes aujourd'hui` };
    }
    if (q.minuteWindow.length >= limits.perMinute.warn) {
      return { allowed: true, warning: `Cadence Gemini élevée : ${q.minuteWindow.length}/${limits.perMinute.max} req/min` };
    }
  }

  if (provider === 'groq') {
    if (q.daily >= limits.groq?.block ?? limits.daily?.block) {
      return { allowed: false, reason: `Quota Groq journalier atteint (${q.daily}/${limits.groq?.max ?? limits.daily?.max})` };
    }
  }

  return { allowed: true };
}

export function incrementQuota(provider) {
  let quotas = resetIfNeeded(loadQuotas());
  const now = Date.now();

  if (provider === 'tavily') {
    quotas.tavily.monthly += 1;
  }
  if (provider === 'gemini') {
    quotas.gemini.daily += 1;
    quotas.gemini.minuteWindow = [
      ...(quotas.gemini.minuteWindow || []).filter(ts => now - ts < 60000),
      now,
    ];
  }
  if (provider === 'groq') {
    quotas.groq.daily += 1;
  }

  saveQuotas(quotas);
}

export function getQuotaStatus() {
  const quotas = resetIfNeeded(loadQuotas());
  const now = Date.now();
  const minuteWindow = (quotas.gemini.minuteWindow || []).filter(ts => now - ts < 60000);

  return {
    tavily: {
      monthly: { used: quotas.tavily.monthly, max: LIMITS.tavily.monthly.max },
    },
    gemini: {
      daily: { used: quotas.gemini.daily, max: LIMITS.gemini.daily.max },
      perMinute: { used: minuteWindow.length, max: LIMITS.gemini.perMinute.max },
    },
    groq: {
      daily: { used: quotas.groq.daily, max: LIMITS.groq.daily.max },
    },
  };
}

// Express middleware: validates quota before calling the API, then increments
export function quotaMiddleware(provider) {
  return (req, res, next) => {
    const check = checkQuota(provider);
    if (!check.allowed) {
      return res.status(429).json({ error: check.reason, quotaExceeded: true });
    }
    if (check.warning) {
      res.set('X-Quota-Warning', check.warning);
    }
    incrementQuota(provider);
    next();
  };
}
