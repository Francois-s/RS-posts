# RS Posts — Guide de démarrage

## 1. Obtenir les clés API gratuites

### Tavily (recherche web)
1. Aller sur https://tavily.com
2. Créer un compte gratuit
3. Copier la clé API (`tvly-...`)

### Google Gemini
1. Aller sur https://aistudio.google.com/app/apikey
2. Cliquer "Create API Key"
3. Copier la clé (`AIzaSy...`)

### Pollinations.ai
Aucune clé requise — gratuit et illimité.

---

## 2. Configurer le serveur

```bash
cd server
cp .env.example .env
# Éditer .env et coller vos clés
```

---

## 3. Lancer l'application

**Terminal 1 — Backend :**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend :**
```bash
cd client
npm run dev
```

Ouvrir http://localhost:5173

---

## Limites API surveillées automatiquement

| Provider    | Limite          | Alerte à | Blocage à |
|-------------|-----------------|----------|-----------|
| Tavily      | 1 000 req/mois  | 850      | 970       |
| Gemini      | 1 500 req/jour  | 1 300    | 1 480     |
| Gemini      | 15 req/min      | 12       | 14        |
| Pollinations| Illimité        | —        | —         |

Le widget **"Quotas API"** en bas à droite de l'interface affiche l'état en temps réel.
