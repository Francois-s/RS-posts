import { Router } from 'express';
import { fetchAllThemes, fetchNewsByTheme, THEMES } from '../services/tavily.js';
import { suggestTitles } from '../services/gemini.js';
import { quotaMiddleware } from '../middleware/quotaGuard.js';

const router = Router();

// GET /api/news/themes — list available themes
router.get('/themes', (req, res) => {
  res.json(THEMES);
});

// GET /api/news?themes=ai_llm,web_dev — fetch news (uses 1 Tavily req per theme + 1 Gemini for ranking)
router.get('/', quotaMiddleware('tavily'), async (req, res) => {
  try {
    const requestedThemes = req.query.themes
      ? req.query.themes.split(',').filter(t => THEMES[t])
      : Object.keys(THEMES);

    const articles = await fetchAllThemes(requestedThemes);

    // Attach theme label to each article
    const enriched = articles.map(a => ({
      ...a,
      themeLabel: THEMES[a.theme]?.label || a.theme,
      themeIcon: THEMES[a.theme]?.icon || '📰',
      themeColor: THEMES[a.theme]?.color || 'gray',
    }));

    res.json({ articles: enriched, total: enriched.length });
  } catch (err) {
    console.error('Erreur /api/news:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des actualités' });
  }
});

// POST /api/news/suggest — AI picks the best articles (uses 1 Gemini req)
router.post('/suggest', quotaMiddleware('gemini'), async (req, res) => {
  try {
    const { articles } = req.body;
    if (!Array.isArray(articles) || articles.length === 0) {
      return res.status(400).json({ error: 'Liste d\'articles requise' });
    }
    const suggested = await suggestTitles(articles);
    res.json({ suggested });
  } catch (err) {
    console.error('Erreur /api/news/suggest:', err.message);
    res.status(500).json({ error: 'Erreur lors de la suggestion' });
  }
});

export default router;
