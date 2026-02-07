import type { ProductState } from '@/types';

function sanitize(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function buildLandingPage(product: ProductState): string {
  const name = sanitize(product.name);
  const tagline = sanitize(product.tagline);
  const description = sanitize(product.description);
  const price = sanitize(product.price);
  const ctaText = sanitize(product.ctaText || 'Buy Now');
  const features = product.features.map(sanitize);
  const targetAudience = sanitize(product.targetAudience);

  // Image is a data URL (base64) so it's safe to embed directly
  const imageUrl = product.imageUrl;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name} - ${tagline}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, sans-serif;
      background: linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 50%, #0a0a0a 100%);
      color: #ededed;
      min-height: 100vh;
    }
    .container { max-width: 800px; margin: 0 auto; padding: 60px 24px; }
    .hero { text-align: center; margin-bottom: 48px; }
    .hero img {
      width: 100%; max-width: 600px; border-radius: 16px;
      box-shadow: 0 20px 60px rgba(139, 92, 246, 0.3);
      margin-bottom: 32px;
    }
    .hero h1 {
      font-size: 2.5rem; font-weight: 800;
      background: linear-gradient(135deg, #8b5cf6, #06b6d4);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text; margin-bottom: 12px;
    }
    .hero .tagline {
      font-size: 1.25rem; color: #a1a1aa; margin-bottom: 8px;
    }
    .hero .price {
      font-size: 1.5rem; font-weight: 700; color: #8b5cf6; margin-bottom: 24px;
    }
    .description {
      font-size: 1.1rem; line-height: 1.7; color: #d4d4d8;
      max-width: 600px; margin: 0 auto 40px;
    }
    .features {
      display: grid; gap: 16px; margin-bottom: 48px;
      max-width: 500px; margin-left: auto; margin-right: auto;
    }
    .feature {
      display: flex; align-items: center; gap: 12px;
      padding: 16px; border-radius: 12px;
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.2);
    }
    .feature::before { content: "\\2713"; color: #8b5cf6; font-weight: 700; }
    .cta-section { text-align: center; margin-top: 48px; }
    .cta-button {
      display: inline-block; padding: 16px 48px;
      background: linear-gradient(135deg, #8b5cf6, #06b6d4);
      color: white; font-size: 1.1rem; font-weight: 700;
      border: none; border-radius: 12px; cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      text-decoration: none;
    }
    .cta-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(139, 92, 246, 0.5);
    }
    .audience {
      text-align: center; margin-top: 32px;
      font-size: 0.9rem; color: #71717a;
    }
    .toast {
      position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
      background: #18181b; border: 1px solid #3f3f46; color: #ededed;
      padding: 12px 24px; border-radius: 8px; font-size: 0.9rem;
      opacity: 0; transition: opacity 0.3s; pointer-events: none;
    }
    .toast.show { opacity: 1; }
    .click-counter {
      text-align: center; margin-top: 24px;
      font-size: 0.85rem; color: #71717a;
    }
    .click-counter span {
      color: #8b5cf6; font-weight: 600;
    }
    @media (max-width: 640px) {
      .hero h1 { font-size: 1.75rem; }
      .container { padding: 40px 16px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="hero">
      ${imageUrl ? `<img src="${imageUrl}" alt="${name}">` : ''}
      <h1>${name}</h1>
      <p class="tagline">${tagline}</p>
      ${price ? `<p class="price">${price}</p>` : ''}
    </div>
    <p class="description">${description}</p>
    ${features.length > 0 ? `
    <div class="features">
      ${features.map((f) => `<div class="feature">${f}</div>`).join('\n      ')}
    </div>` : ''}
    <div class="cta-section">
      <button class="cta-button" onclick="handleClick()">${ctaText}</button>
      <p class="click-counter"><span id="count">0</span> people interested</p>
    </div>
    ${targetAudience ? `<p class="audience">Designed for ${targetAudience}</p>` : ''}
  </div>
  <div class="toast" id="toast">Thanks for your interest! We'll notify you when this launches.</div>
  <script>
    function updateCount(n) {
      document.getElementById('count').textContent = n;
    }
    async function loadCount() {
      try {
        var res = await fetch('/api/click');
        var data = await res.json();
        updateCount(data.clicks);
      } catch (e) {}
    }
    async function handleClick() {
      try {
        var res = await fetch('/api/click', { method: 'POST' });
        var data = await res.json();
        updateCount(data.clicks);
      } catch (e) {}
      var toast = document.getElementById('toast');
      toast.classList.add('show');
      setTimeout(function() { toast.classList.remove('show'); }, 3000);
    }
    loadCount();
  </script>
</body>
</html>`;
}

export function buildClickHandler(): string {
  return `let clicks = 0;

module.exports = (req, res) => {
  if (req.method === 'POST') {
    clicks++;
    res.status(200).json({ clicks });
  } else if (req.method === 'GET') {
    res.status(200).json({ clicks });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
};`;
}
