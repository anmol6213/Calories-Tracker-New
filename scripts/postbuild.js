// Runs after `expo export`: writes robots.txt + sitemap.xml, removes non-public routes,
// and fails the build if the CSP hash in vercel.json no longer matches the inline bootstrap script.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const site = (
  process.env.EXPO_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/+$/, '');

// 1) Remove dev/duplicate routes that expo-router exports
fs.rmSync(path.join(dist, '_sitemap.html'), { force: true });
fs.rmSync(path.join(dist, '(tabs)'), { recursive: true, force: true });

// 2) robots + sitemap (/history is private to the device and noindex)
const pages = ['/', '/about'];
let robots = 'User-agent: *\nAllow: /\nDisallow: /api/\n';
if (site) {
  const urls = pages.map((p) => `  <url><loc>${site}${p === '/' ? '' : p}</loc></url>`).join('\n');
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  robots += `Sitemap: ${site}/sitemap.xml\n`;
  console.log(`postbuild: sitemap.xml written for ${site}`);
} else {
  console.warn('postbuild: no site URL (set EXPO_PUBLIC_SITE_URL), skipping sitemap.xml');
}
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);

// 3) CSP guard: every executable inline script must be allowed by a sha256 in vercel.json
const vercel = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter((m) => !/application\/ld\+json/.test(m[1]))
  .map((m) => m[2]);
for (const code of inline) {
  const hash = `sha256-${crypto.createHash('sha256').update(code).digest('base64')}`;
  if (!vercel.includes(hash)) {
    console.error(`postbuild: inline script hash missing from CSP in vercel.json: '${hash}'`);
    process.exit(1);
  }
}
console.log(`postbuild: CSP OK (${inline.length} inline script hash checked)`);
