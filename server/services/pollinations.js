// Pollinations.ai — free, no API key needed
// Consistent house style enforced via a base style suffix

const BASE_STYLE =
  'professional digital illustration, flat design, clean minimal, tech agency aesthetic, ' +
  'vibrant but harmonious colors, no text, no faces, 16:9 composition, high quality';

const THEME_COLORS = {
  ai_llm: 'purple and violet gradient',
  web_dev: 'blue and cyan gradient',
  seo: 'green and emerald gradient',
  design_ux: 'pink and magenta gradient',
  cybersecurity: 'dark red and orange gradient',
  no_code: 'yellow and amber gradient',
  marketing_digital: 'orange and coral gradient',
  e_commerce: 'teal and green gradient',
};

export function buildImageUrl(imagePrompt, theme = '') {
  const colorHint = THEME_COLORS[theme] || 'blue and purple gradient';
  const fullPrompt = `${imagePrompt}, ${colorHint}, ${BASE_STYLE}`;
  const encoded = encodeURIComponent(fullPrompt);
  // width=1200&height=630 = LinkedIn optimal size
  return `https://image.pollinations.ai/prompt/${encoded}?width=1200&height=630&nologo=true&seed=42`;
}

// Returns a stable seed per article so the image is deterministic
export function buildImageUrlWithSeed(imagePrompt, theme = '', articleId = '') {
  const colorHint = THEME_COLORS[theme] || 'blue and purple gradient';
  const fullPrompt = `${imagePrompt}, ${colorHint}, ${BASE_STYLE}`;
  const encoded = encodeURIComponent(fullPrompt);
  // Derive seed from articleId for reproducibility
  const seed = articleId
    .split('')
    .reduce((acc, c) => acc + c.charCodeAt(0), 0) % 9999;
  return `https://image.pollinations.ai/prompt/${encoded}?width=1200&height=630&nologo=true&seed=${seed}`;
}
