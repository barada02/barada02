import { card, escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';

function langRow(y, barWidth, name, color, percent) {
  const filled = Math.max(2, (percent / 100) * barWidth);
  return `
  <g transform="translate(25, ${y})">
    <text class="text">${escapeXml(name)}</text>
    <text x="${barWidth}" text-anchor="end" class="text">${percent.toFixed(1)}%</text>
    <rect x="0" y="18" width="${barWidth}" height="8" rx="4" fill="${theme.barBg}"/>
    <rect x="0" y="18" width="${filled}" height="8" rx="4" fill="${color}"/>
  </g>`;
}

export function renderTopLangs({ login, langTotals }, maxLangs = 8) {
  const width = 350;
  const barWidth = width - 50;

  const entries = [...langTotals.entries()]
    .sort((a, b) => b[1].size - a[1].size)
    .slice(0, maxLangs);
  const total = entries.reduce((sum, [, v]) => sum + v.size, 0) || 1;

  const height = 55 + entries.length * 36;
  const body = entries
    .map(([name, v], i) => langRow(60 + i * 36, barWidth, name, v.color, (v.size / total) * 100))
    .join('');

  return card(`${login}'s Top Languages`, width, height, body);
}
