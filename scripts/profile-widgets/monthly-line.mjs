import { escapeXml } from './svg.mjs';
import { theme, graphTheme } from './theme.mjs';
import { currentMonthDays, smoothPath } from './chart-utils.mjs';

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function renderMonthlyLine({ login, weeks, now = new Date() }) {
  const width = 760;
  const height = 260;
  const left = 35;
  const right = 45;
  const top = 55;
  const bottom = 35;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const days = currentMonthDays(weeks, now);
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  const niceMax = Math.ceil(max / 5) * 5 || 5;
  const stepX = days.length > 1 ? chartWidth / (days.length - 1) : 0;

  const points = days.map((d, i) => ({
    x: left + i * stepX,
    y: top + chartHeight - (d.contributionCount / niceMax) * chartHeight,
    date: d.date,
    count: d.contributionCount,
  }));

  const line = points.length > 1
    ? smoothPath(points)
    : points.length === 1
      ? `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
      : '';
  const baseline = top + chartHeight;
  const area = points.length > 1
    ? `${line} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`
    : '';

  const gridLines = [0, 0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = top + chartHeight - f * chartHeight;
      const val = Math.round(f * niceMax);
      return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${left + chartWidth}" y2="${y.toFixed(1)}" stroke="${graphTheme.text}" stroke-opacity="0.12" stroke-dasharray="2 4" />
      <text x="${left + chartWidth + 6}" y="${(y + 3).toFixed(1)}" class="axis">${val}</text>`;
    })
    .join('');

  const labelStep = Math.max(1, Math.ceil(points.length / 10));
  const dayLabels = points
    .map((p, i) => {
      if (i % labelStep !== 0 && i !== points.length - 1) return '';
      const dayNum = Number(p.date.slice(8, 10));
      return `<text x="${p.x.toFixed(1)}" y="${height - 12}" text-anchor="middle" class="axis">${dayNum}</text>`;
    })
    .join('');

  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="${graphTheme.text}"><title>${escapeXml(p.date)}: ${p.count} contributions</title></circle>`)
    .join('');

  const monthName = MONTH_NAMES[now.getUTCMonth()];

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${graphTheme.title}; }
    .axis { font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${graphTheme.text}; opacity: 0.65; }
  </style>
  <defs>
    <linearGradient id="monthlyArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${graphTheme.title}" stop-opacity="0.55" />
      <stop offset="100%" stop-color="${graphTheme.title}" stop-opacity="0" />
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="25" y="35" class="title">${escapeXml(login)}'s ${escapeXml(monthName)} Contributions</text>
  ${gridLines}
  ${dayLabels}
  ${area ? `<path d="${area}" fill="url(#monthlyArea)" stroke="none" />` : ''}
  <path d="${line}" fill="none" stroke="${graphTheme.text}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
  ${dots}
</svg>`;
}
