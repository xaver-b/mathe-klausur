// Erzeugt die PNG-Icons aus public/icons/favicon.svg: node tests/make-icons.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const svg = fs.readFileSync('public/icons/favicon.svg', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
const make = async (size, file, { maskable = false } = {}) => {
  // maskable: Motiv kleiner, Hintergrund vollflächig (Sicherheitszone)
  const inner = maskable ? svg.replace('rx="112"', 'rx="0"').replace('viewBox="0 0 512 512"', 'viewBox="-64 -64 640 640"') : svg;
  const html = `<html><body style="margin:0;background:${maskable ? '#1c2724' : 'transparent'}">${inner.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`;
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html);
  await page.screenshot({ path: `public/icons/${file}`, omitBackground: !maskable, clip: { x: 0, y: 0, width: size, height: size } });
};
await make(192, 'icon-192.png');
await make(512, 'icon-512.png');
await make(512, 'icon-maskable-512.png', { maskable: true });
await make(180, 'apple-touch-icon.png', { maskable: true });
await browser.close();
console.log('Icons erstellt.');
