import { card, escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';

const FALLBACK_COLORS = ['#fe428e', '#a9fef7', '#f8d847', '#7c83fd', '#51e5a8', '#ff8c69'];

function legendRow(y, color, name, percent) {
  return `
  <g transform="translate(220, ${y})">
    <rect x="0" y="-11" width="12" height="12" rx="3" fill="${color}"/>
    <text x="20" class="text">${escapeXml(name)}</text>
    <text x="250" text-anchor="end" class="text bold">${percent.toFixed(1)}%</text>
  </g>`;
}

export function renderTopLangs({ login, langTotals }, maxLangs = 6) {
  const width = 480;
  const height = 250;
  const cx = 115;
  const cy = 150;
  const r = 65;
  const strokeWidth = 26;
  const circumference = 2 * Math.PI * r;

  const sorted = [...langTotals.entries()].sort((a, b) => b[1].size - a[1].size);
  const total = sorted.reduce((sum, [, v]) => sum + v.size, 0) || 1;

  const top = sorted.slice(0, maxLangs).map(([name, v], i) => ({
    name,
    size: v.size,
    color: v.color || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }));
  const otherSize = sorted.slice(maxLangs).reduce((sum, [, v]) => sum + v.size, 0);
  const segments = otherSize > 0 ? [...top, { name: 'Other', size: otherSize, color: theme.barBg }] : top;

  let cumulative = 0;
  const arcs = segments.map((seg) => {
    const segLen = (seg.size / total) * circumference;
    const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.color}"
      stroke-width="${strokeWidth}" stroke-dasharray="${segLen} ${circumference - segLen}"
      stroke-dashoffset="${-cumulative}"><title>${escapeXml(seg.name)}: ${((seg.size / total) * 100).toFixed(1)}%</title></circle>`;
    cumulative += segLen;
    return arc;
  }).join('');

  const topLang = top[0];
  const topPercent = topLang ? ((topLang.size / total) * 100).toFixed(0) : '0';
  const centerLabel = topLang && topLang.name.length > 12 ? `${topLang.name.slice(0, 11)}…` : (topLang?.name ?? '');

  const legend = segments
    .map((seg, i) => legendRow(58 + i * 26, seg.color, seg.name, (seg.size / total) * 100))
    .join('');

  const body = `
  <g transform="rotate(-90 ${cx} ${cy})">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${theme.barBg}" stroke-width="${strokeWidth}" />
    ${arcs}
  </g>
  <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="big">${topPercent}%</text>
  <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="small">${escapeXml(centerLabel)}</text>
  ${legend}`;

  return card(`${login}'s Top Languages`, width, height, body);
}
