import { Router } from 'express';
import { generateLinkedInPost, generateImagePrompt } from '../services/gemini.js';
import { buildImageUrlWithSeed } from '../services/pollinations.js';
import { quotaMiddleware } from '../middleware/quotaGuard.js';

const router = Router();

// POST /api/posts/generate — generate LinkedIn post + image URL for one article
// Uses 2 Gemini requests (post text + image prompt)
router.post('/generate', async (req, res) => {
  const { article } = req.body;
  if (!article?.title) {
    return res.status(400).json({ error: 'Article manquant ou invalide' });
  }

  // Check Gemini quota manually (2 calls)
  const { checkQuota, incrementQuota } = await import('../middleware/quotaGuard.js');

  const check1 = checkQuota('gemini');
  if (!check1.allowed) return res.status(429).json({ error: check1.reason, quotaExceeded: true });

  const check2 = checkQuota('gemini');
  if (!check2.allowed) return res.status(429).json({ error: check2.reason, quotaExceeded: true });

  try {
    // Run both Gemini calls in parallel to save time
    const [postText, imagePromptText] = await Promise.all([
      generateLinkedInPost(article),
      generateImagePrompt(article),
    ]);

    // Count the 2 Gemini calls
    incrementQuota('gemini');
    incrementQuota('gemini');

    const imageUrl = buildImageUrlWithSeed(imagePromptText, article.theme, article.id);

    if (check1.warning) res.set('X-Quota-Warning', check1.warning);

    res.json({
      postText,
      imageUrl,
      imagePrompt: imagePromptText,
      article,
    });
  } catch (err) {
    console.error('Erreur /api/posts/generate:', err.message);
    res.status(500).json({ error: 'Erreur lors de la génération du post' });
  }
});

// POST /api/posts/generate-batch — generate posts for multiple articles
router.post('/generate-batch', async (req, res) => {
  const { articles } = req.body;
  if (!Array.isArray(articles) || articles.length === 0) {
    return res.status(400).json({ error: 'Liste d\'articles requise' });
  }
  if (articles.length > 10) {
    return res.status(400).json({ error: 'Maximum 10 articles par batch pour préserver les quotas' });
  }

  const { checkQuota, incrementQuota } = await import('../middleware/quotaGuard.js');

  // 2 Gemini calls per article
  const requiredCalls = articles.length * 2;
  for (let i = 0; i < requiredCalls; i++) {
    const check = checkQuota('gemini');
    if (!check.allowed) {
      return res.status(429).json({
        error: `Quota insuffisant pour générer ${articles.length} posts (besoin de ${requiredCalls} appels). ${check.reason}`,
        quotaExceeded: true,
      });
    }
  }

  const results = [];
  for (const article of articles) {
    try {
      const [postText, imagePromptText] = await Promise.all([
        generateLinkedInPost(article),
        generateImagePrompt(article),
      ]);
      incrementQuota('gemini');
      incrementQuota('gemini');

      results.push({
        article,
        postText,
        imageUrl: buildImageUrlWithSeed(imagePromptText, article.theme, article.id),
        imagePrompt: imagePromptText,
        success: true,
      });
    } catch (err) {
      results.push({ article, error: err.message, success: false });
    }
  }

  res.json({ results });
});

export default router;
