import { escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';
import { monthlyTotals, smoothPath } from './chart-utils.mjs';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function renderMonthlyLine({ login, weeks }) {
  const width = 760;
  const height = 260;
  const left = 35;
  const right = 45;
  const top = 55;
  const bottom = 35;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const totals = monthlyTotals(weeks);
  const max = Math.max(1, ...totals.map((t) => t.total));
  const niceMax = Math.ceil(max / 50) * 50 || 50;
  const stepX = totals.length > 1 ? chartWidth / (totals.length - 1) : 0;

  const points = totals.map((t, i) => ({
    x: left + i * stepX,
    y: top + chartHeight - (t.total / niceMax) * chartHeight,
    key: t.key,
    total: t.total,
  }));

  const line = smoothPath(points);
  const baseline = top + chartHeight;
  const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = top + chartHeight - f * chartHeight;
      const val = Math.round(f * niceMax);
      return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${left + chartWidth}" y2="${y.toFixed(1)}" stroke="${theme.text}" stroke-opacity="0.12" stroke-dasharray="2 4" />
      <text x="${left + chartWidth + 6}" y="${(y + 3).toFixed(1)}" class="axis">${val}</text>`;
    })
    .join('');

  const monthLabels = points
    .map((p) => {
      const month = MONTH_NAMES[Number(p.key.slice(5, 7)) - 1];
      return `<text x="${p.x.toFixed(1)}" y="${height - 12}" text-anchor="middle" class="axis">${month}</text>`;
    })
    .join('');

  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="${theme.text}"><title>${escapeXml(p.key)}: ${p.total} contributions</title></circle>`)
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.title}; }
    .axis { font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; opacity: 0.65; }
  </style>
  <defs>
    <linearGradient id="monthlyArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${theme.title}" stop-opacity="0.55" />
      <stop offset="100%" stop-color="${theme.title}" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="25" y="35" class="title">${escapeXml(login)}'s Monthly Contributions</text>
  ${gridLines}
  ${monthLabels}
  <path d="${area}" fill="url(#monthlyArea)" stroke="none" />
  <path d="${line}" fill="none" stroke="${theme.text}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
  ${dots}
</svg>`;
}
