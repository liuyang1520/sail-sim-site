const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { chromium } = require('playwright-core');

const base = 'https://liuyang1520.github.io/sail-sim-site/';
const store = 'https://apps.apple.com/app/id6796921510';
const pages = ['', 'support/', 'privacy/', '404.html'];
const widths = [320, 375, 393, 430, 720, 768, 900, 1024, 1440];

// Render local files at their Pages URLs, including the project path on the 404 page.
function localFile(url) {
  assert.ok(url.startsWith(base), `Outside the site: ${url}`);
  const path = url.slice(base.length);
  return path.endsWith('/') || !path ? path + 'index.html' : path;
}

async function checkSite(browser) {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  const anchors = new Map();
  const links = new Set();
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base) || !existsSync(localFile(url))) return route.abort();
    return route.fulfill({ path: localFile(url) });
  });

  for (const path of pages) {
    await page.goto(base + path);
    assert.match(await page.title(), /Sail Sim/);
    const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id));
    assert.equal(ids.length, new Set(ids).size, `Duplicate id on ${path}`);
    anchors.set(base + path, new Set(ids));
    const targets = await page.locator('a, link, img').evaluateAll(nodes => nodes.map(n => n.href || n.src));
    for (const target of targets) links.add(target);

    if (path === '') {
      await page.locator('.hero a[href="#whats-new"]').click();
      await page.locator('#whats-new .chart-preview img').evaluate(img => img.decode());
      for (const section of ['.hero', '.final-cta']) {
        const button = page.locator(section + ' .button-primary');
        assert.equal(await button.getAttribute('href'), store);
        assert.ok(await button.isVisible());
      }
    }
    if (path === 'support/') {
      assert.equal(await page.locator('.signal-card a').getAttribute('href'), store);
      for (const id of [
        'anchoring', 'deferred-decisions', 'save-recovery',
        'chart-plotting', 'adjust-estimate', 'clock-modes',
      ]) {
        const faq = page.locator('details#' + id);
        await faq.locator('summary').click();
        assert.ok(await faq.locator('.answer').isVisible(), id);
      }
    }

    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.ok(!overflow, `Horizontal overflow on /${path} at ${width}px`);
      if (path === '') {
        const clipped = await page.locator('.hero-copy').evaluate(el => el.scrollWidth > el.clientWidth);
        assert.ok(!clipped, `Clipped hero content at ${width}px`);
        const square = await page.locator('.app-instrument img').evaluate(img =>
          img.naturalWidth > 0 && Math.abs(img.offsetWidth - img.offsetHeight) <= 1);
        assert.ok(square, `Missing or distorted artwork at ${width}px`);
      }
    }
    console.log(`Checked /${path} at ${widths.length} widths`);
  }

  for (const target of links) {
    const url = new URL(target);
    if (url.origin !== new URL(base).origin) continue;
    const [dest, id] = target.split('#');
    assert.ok(existsSync(localFile(dest)), `Missing file: ${target}`);
    if (id) assert.ok(anchors.get(dest)?.has(id), `Missing anchor: ${target}`);
  }
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await checkSite(browser);
  } finally {
    await browser.close();
  }
})();
