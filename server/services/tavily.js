import axios from 'axios';

const TAVILY_API_URL = 'https://api.tavily.com/search';

// Thematic search queries mapped to display labels
const THEME_QUERIES = {
  ai_llm: 'intelligence artificielle LLM ChatGPT Claude Gemini actualité',
  web_dev: 'développement web JavaScript framework React Next.js actualité',
  seo: 'SEO référencement naturel Google algorithme actualité',
  design_ux: 'design UX UI web tendances actualité',
  cybersecurity: 'cybersécurité menace web sécurité informatique actualité',
  no_code: 'no-code low-code outils automatisation actualité',
  marketing_digital: 'marketing digital réseaux sociaux stratégie actualité',
  e_commerce: 'e-commerce vente en ligne tendances actualité',
};

export const THEMES = {
  ai_llm: { label: 'IA & LLM', icon: '🤖', color: 'purple' },
  web_dev: { label: 'Web Dev', icon: '💻', color: 'blue' },
  seo: { label: 'SEO', icon: '🔍', color: 'green' },
  design_ux: { label: 'Design & UX', icon: '🎨', color: 'pink' },
  cybersecurity: { label: 'Cybersécurité', icon: '🔒', color: 'red' },
  no_code: { label: 'No-Code', icon: '⚡', color: 'yellow' },
  marketing_digital: { label: 'Marketing', icon: '📣', color: 'orange' },
  e_commerce: { label: 'E-Commerce', icon: '🛒', color: 'teal' },
};

export async function fetchNewsByTheme(theme) {
  if (!THEME_QUERIES[theme]) {
    throw new Error(`Thème inconnu : ${theme}`);
  }

  const response = await axios.post(
    TAVILY_API_URL,
    {
      query: THEME_QUERIES[theme],
      search_depth: 'basic',
      include_answer: false,
      include_images: false,
      max_results: 8,
      days: 7,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    }
  );

  return response.data.results.map((r, i) => ({
    id: `${theme}_${Date.now()}_${i}`,
    theme,
    title: r.title,
    url: r.url,
    content: r.content?.slice(0, 400) || '',
    publishedDate: r.published_date || null,
    score: r.score || 0,
  }));
}

export async function fetchAllThemes(selectedThemes = Object.keys(THEMES)) {
  const results = await Promise.allSettled(
    selectedThemes.map(theme => fetchNewsByTheme(theme))
  );

  return results.flatMap((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    console.error(`Erreur thème ${selectedThemes[i]}:`, r.reason?.message);
    return [];
  });
}
