const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'https://ainak.pk';
const OUTPUT = path.join(__dirname, '..', 'scraped');

async function scrape() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1366, height: 768 },
  });
  const page = await context.newPage();

  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Get FULL HTML
  const html = await page.content();
  fs.writeFileSync(path.join(OUTPUT, 'homepage.html'), html);

  // Get header HTML
  const headerHTML = await page.evaluate(() => {
    const header = document.querySelector('header.header, header, #masthead');
    return header ? header.outerHTML.slice(0, 20000) : '';
  });
  fs.writeFileSync(path.join(OUTPUT, 'header.html'), headerHTML);

  // Get all banner/slider images
  const bannerImages = await page.evaluate(() => {
    const imgs = [];
    document.querySelectorAll('.swiper-slide img, .banner img, .hero img, .slider img, [class*="banner"] img, [class*="slider"] img').forEach(img => {
      const src = img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src');
      if (src && !imgs.includes(src)) imgs.push(src);
    });
    // Also check background images
    document.querySelectorAll('[style*="background"]').forEach(el => {
      const style = el.getAttribute('style') || '';
      const match = style.match(/url\(['"]?([^'"]+)['"]?\)/);
      if (match) imgs.push(match[1]);
    });
    return imgs;
  });
  fs.writeFileSync(path.join(OUTPUT, 'banner-images.json'), JSON.stringify(bannerImages, null, 2));

  // Get all images on homepage
  const allImages = await page.evaluate(() => {
    const imgs = [];
    document.querySelectorAll('img').forEach(img => {
      const src = img.src || img.getAttribute('data-src');
      const alt = img.alt;
      const cls = img.className;
      if (src) imgs.push({ src, alt, cls });
    });
    return imgs;
  });
  fs.writeFileSync(path.join(OUTPUT, 'all-images.json'), JSON.stringify(allImages, null, 2));

  // Get category section HTML
  const catSection = await page.evaluate(() => {
    const sections = [];
    document.querySelectorAll('section, .elementor-section, .row').forEach(el => {
      if (el.querySelectorAll('img').length > 3) {
        sections.push({ class: el.className, html: el.outerHTML.slice(0, 5000) });
      }
    });
    return sections.slice(0, 5);
  });
  fs.writeFileSync(path.join(OUTPUT, 'sections.json'), JSON.stringify(catSection, null, 2));

  // Get the FULL page CSS from stylesheets
  const cssLinks = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => l.href);
  });
  fs.writeFileSync(path.join(OUTPUT, 'css-links.json'), JSON.stringify(cssLinks, null, 2));

  // Take full page screenshot
  await page.screenshot({ path: path.join(OUTPUT, 'homepage-full.png'), fullPage: true });

  console.log('Banner images:', bannerImages.length);
  console.log('All images:', allImages.length);
  console.log('CSS links:', cssLinks.length);
  console.log('Done! Files saved to', OUTPUT);

  await browser.close();
}

scrape().catch(console.error);
