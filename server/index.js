import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import newsRoutes from './routes/news.js';
import postsRoutes from './routes/posts.js';
import quotaRoutes from './routes/quota.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Parse JSON bodies
app.use(express.json());

// CORS — allow Vite dev server
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173'] }));

// Global rate limiter: max 60 requests per minute per IP (protects the server itself)
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Trop de requêtes, veuillez patienter.' },
  })
);

// Routes
app.use('/api/news', newsRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/quota', quotaRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// 404
app.use((req, res) => res.status(404).json({ error: 'Route introuvable' }));

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Erreur non gérée:', err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  if (!process.env.TAVILY_API_KEY) console.warn('⚠️  TAVILY_API_KEY manquante dans .env');
  if (!process.env.GEMINI_API_KEY) console.warn('⚠️  GEMINI_API_KEY manquante dans .env');
});
