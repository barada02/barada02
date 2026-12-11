import { escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';

const ITEM_W = 86;
const ITEM_H = 78;
const ICON_SIZE = 40;
const CATEGORY_HEADER_H = 32;
const CATEGORY_GAP = 16;
const PADDING = 25;

function wrapLabel(label) {
  if (label.length <= 10 || !label.includes(' ')) return [label];
  const mid = Math.floor(label.length / 2);
  const spaceIdx = label.lastIndexOf(' ', mid) >= 0 ? label.lastIndexOf(' ', mid) : label.indexOf(' ');
  return [label.slice(0, spaceIdx), label.slice(spaceIdx + 1)];
}

function item(x, y, { label, icon }) {
  const iconX = x + (ITEM_W - ICON_SIZE) / 2;
  const lines = wrapLabel(label);
  const labelY = y + ICON_SIZE + 16;
  const text = lines
    .map((line, i) => `<tspan x="${x + ITEM_W / 2}" dy="${i === 0 ? 0 : 13}">${escapeXml(line)}</tspan>`)
    .join('');

  return `
  <g>
    <image href="${icon}" xlink:href="${icon}" x="${iconX}" y="${y}" width="${ICON_SIZE}" height="${ICON_SIZE}" />
    <text x="${x + ITEM_W / 2}" y="${labelY}" text-anchor="middle" class="label">${text}</text>
  </g>`;
}

export function renderSkills({ login, categories }, width = 820) {
  const contentWidth = width - PADDING * 2;
  const itemsPerRow = Math.max(1, Math.floor(contentWidth / ITEM_W));

  let y = 55;
  let body = '';

  for (const category of categories) {
    const rows = Math.ceil(category.items.length / itemsPerRow);

    body += `
  <rect x="${PADDING}" y="${y + 6}" width="4" height="16" rx="2" fill="${category.accent}" />
  <text x="${PADDING + 12}" y="${y + 18}" class="category">${escapeXml(category.name)}</text>`;
    y += CATEGORY_HEADER_H;

    category.items.forEach((entry, i) => {
      const col = i % itemsPerRow;
      const row = Math.floor(i / itemsPerRow);
      const x = PADDING + col * ITEM_W;
      body += item(x, y + row * ITEM_H, entry);
    });

    y += rows * ITEM_H + CATEGORY_GAP;
  }

  const height = y + 5;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.title}; }
    .category { font: 600 13px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; }
    .label { font: 400 11px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; opacity: 0.85; }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="${PADDING}" y="35" class="title">${escapeXml(login)}'s Skills &amp; Technologies</text>
  ${body}
</svg>`;
}
