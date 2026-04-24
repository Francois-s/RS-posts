import axios from 'axios';

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGemini(prompt, temperature = 0.8) {
  const response = await axios.post(
    `${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature, maxOutputTokens: 1024 },
    },
    { timeout: 30000 }
  );

  const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Réponse Gemini vide');
  return text.trim();
}

export async function generateLinkedInPost(article) {
  const prompt = `Tu es un expert en communication LinkedIn pour une agence web.
Rédige un post LinkedIn professionnel et engageant en français basé sur cet article.

Titre : ${article.title}
Résumé : ${article.content}
URL source : ${article.url}
Thème : ${article.themeLabel}

Consignes strictes :
- Entre 150 et 280 mots
- Commence par une accroche percutante (question ou affirmation forte)
- 3 à 4 points clés structurés avec des emojis pertinents
- Appel à l'action final (commentaire, partage ou lien)
- Ton professionnel mais accessible
- Hashtags pertinents à la fin (5 maximum)
- Ne jamais inventer des faits non présents dans le résumé
- Mentionner la source naturellement

Réponds uniquement avec le texte du post, sans commentaire ni explication.`;

  return callGemini(prompt, 0.82);
}

export async function generateImagePrompt(article) {
  const prompt = `Tu es un directeur artistique. Génère un prompt court en anglais (max 25 mots) pour créer une image abstraite et professionnelle pour illustrer ce sujet LinkedIn.

Sujet : ${article.title}
Thème : ${article.themeLabel}

Contraintes :
- Style : illustration numérique moderne, flat design ou isometric
- Palette : couleurs professionnelles et cohérentes
- Pas de texte dans l'image
- Pas de visage humain réaliste
- Adapté à un post LinkedIn professionnel

Réponds uniquement avec le prompt en anglais, sans guillemets ni explication.`;

  return callGemini(prompt, 0.7);
}

export async function suggestTitles(rawArticles) {
  const list = rawArticles
    .slice(0, 20)
    .map((a, i) => `${i + 1}. [${a.themeLabel}] ${a.title}`)
    .join('\n');

  const prompt = `Voici une liste d'articles tech de la semaine. Sélectionne les 10 plus pertinents pour une agence web et retourne-les en JSON.

Articles :
${list}

Réponds uniquement avec un tableau JSON de nombres (les indices 1-based des articles choisis), exemple : [1, 3, 5, 7, 9, 10, 12, 15, 17, 20]`;

  const text = await callGemini(prompt, 0.3);
  try {
    const match = text.match(/\[[\d,\s]+\]/);
    if (!match) return rawArticles.slice(0, 10);
    const indices = JSON.parse(match[0]);
    return indices.map(i => rawArticles[i - 1]).filter(Boolean);
  } catch {
    return rawArticles.slice(0, 10);
  }
}
