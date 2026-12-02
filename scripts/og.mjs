// Builds a share image and a share page for every section of index.html.
//   og/<section>.jpg      1200x630 picture of the top of the section
//   s/<section>/index.html  page X and Facebook read for the preview; a browser is sent on to /#<section>
//   (no meta refresh on purpose: link-preview robots follow it and would end up on the front page)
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

const version = createHash('sha1').update(readFileSync('index.html')).update(readFileSync('scripts/og.mjs')).digest('hex').slice(0, 8);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1.2, reducedMotion: 'reduce' });
  const frame = await browser.newPage({ viewport: { width: 1200, height: 630 } });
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
    // Frame: from the section heading to the end of its first block (chart, panel or card row).
    const box = await page.evaluate(id => {
      const s = document.getElementById(id), kids = [...(s.querySelector('.wrap') || s).children].filter(el => el.offsetHeight > 0);
      const head = kids[0] || s, body = kids.find((el, i) => i > 0 && el.offsetHeight > 120) || kids[1] || head;
      const top = head.getBoundingClientRect().top + scrollY - 28;
      const bottom = Math.min(s.getBoundingClientRect().bottom + scrollY, body.getBoundingClientRect().bottom + scrollY + 28);
      return { y: Math.max(0, top), h: Math.max(525, Math.min(760, bottom - top)) };   // 525 fills the card exactly; up to 760 still reads on a phone
    }, sec.id);
    await page.evaluate(y => window.scrollTo(0, y), box.y);
    await page.waitForTimeout(200);
    const shot = await page.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: box.y, width: 1000, height: box.h } });
    // Fit the whole frame into 1200x630 without cutting anything off.
    await frame.setContent(`<body style="margin:0;width:1200px;height:630px;background:#0d2a9c;display:flex;align-items:center;justify-content:center;overflow:hidden">
      <img src="data:image/png;base64,${shot.toString('base64')}" style="max-width:1200px;max-height:630px;width:auto;height:auto;display:block"></body>`);
    await frame.waitForTimeout(100);
    await frame.screenshot({ path: `og/${sec.id}.jpg`, type: 'jpeg', quality: 88 });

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
