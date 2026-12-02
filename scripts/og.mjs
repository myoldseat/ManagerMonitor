// Builds a share image and a share page for every section of index.html.
//   og/<section>.jpg      1200x630 picture of the top of the section
//   s/<section>/index.html  page X reads for the preview, then sends the reader to /#<section>
// Run from the repo root:  node scripts/og.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SITE = 'https://hasxabialonsobeensackedyet.com';
const SKIP = new Set(['more']);
const PORT = 8765;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 1200));

const version = createHash('sha1').update(readFileSync('index.html')).digest('hex').slice(0, 8);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 525 }, deviceScaleFactor: 1.2, reducedMotion: 'reduce' });
  await page.goto(`http://127.0.0.1:${PORT}/index.html`, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: `.shatter,#toTop,.share-btn,.ticker{display:none!important} html{scroll-behavior:auto!important}` });
  await page.evaluate(() => document.fonts.ready);

  const sections = await page.$$eval('section[id]', els => els.map(s => ({
    id: s.id,
    title: (s.querySelector('h2, h1')?.textContent || '').trim().replace(/\s+/g, ' '),
    blurb: (s.querySelector('.sec-head p, .hero p')?.textContent || '').trim().replace(/\s+/g, ' '),
  })));

  if (existsSync('og')) rmSync('og', { recursive: true });
  if (existsSync('s')) rmSync('s', { recursive: true });
  mkdirSync('og', { recursive: true });

  for (const sec of sections) {
    if (SKIP.has(sec.id)) continue;
    // Bring the section into view so its charts draw, then let them settle.
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'start' }), sec.id);
    await page.waitForTimeout(900);
    await page.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'start' }), sec.id);
    await page.waitForTimeout(300);
    const top = await page.evaluate(id => {
      const s = document.getElementById(id), first = s.querySelector('.wrap > *') || s;
      return Math.max(0, first.getBoundingClientRect().top + scrollY - 28);
    }, sec.id);
    await page.evaluate(y => window.scrollTo(0, y), top);
    await page.waitForTimeout(200);
    await page.screenshot({ path: `og/${sec.id}.jpg`, type: 'jpeg', quality: 86 });

    const title = sec.title ? `${sec.title} · Has Xabi Alonso been sacked yet?` : 'Has Xabi Alonso been sacked yet?';
    const desc = sec.blurb || 'The Chelsea manager sack tracker.';
    const img = `${SITE}/og/${sec.id}.jpg?v=${version}`;
    const dest = `/?s=${sec.id}#${sec.id}`;
    mkdirSync(`s/${sec.id}`, { recursive: true });
    writeFileSync(`s/${sec.id}/index.html`, `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/#${sec.id}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}/s/${sec.id}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@TheManagerMeter">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${img}">
<meta http-equiv="refresh" content="0; url=${dest}">
<script>location.replace(${JSON.stringify(dest)});</script>
<style>body{background:#0d2a9c;color:#f5f7ff;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0}a{color:#ffc23d}</style>
</head><body><p><a href="${dest}">${esc(sec.title || 'Open the page')}</a></p></body></html>
`);
    console.log('built', sec.id);
  }
} finally {
  await browser.close();
  server.kill();
}
