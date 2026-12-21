import { escapeXml } from './svg.mjs';
import { theme, graphTheme, heatLevels } from './theme.mjs';
import { monthlyTotals, smoothPath } from './chart-utils.mjs';

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HEATMAP_OPACITY = 0.3;

function levelFor(count) {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function heatmapCells(weeks, gridLeft, gridTop) {
  let cells = '';
  let monthLabels = '';
  let lastMonth = -1;

  weeks.forEach((week, col) => {
    const x = gridLeft + col * STEP;
    const firstDay = week.contributionDays[0];
    if (firstDay) {
      const month = new Date(firstDay.date).getUTCMonth();
      if (month !== lastMonth) {
        monthLabels += `<text x="${x}" y="${gridTop - 8}" class="small">${MONTH_NAMES[month]}</text>`;
        lastMonth = month;
      }
    }

    week.contributionDays.forEach((day) => {
      const dow = new Date(day.date).getUTCDay();
      const y = gridTop + dow * STEP;
      const level = levelFor(day.contributionCount);
      const fill = level === 0 ? theme.barBg : heatLevels[level];
      cells += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${fill}" fill-opacity="${HEATMAP_OPACITY}"><title>${escapeXml(day.date)}: ${day.contributionCount} contributions</title></rect>`;
    });
  });

  return { cells, monthLabels };
}

function chartLayer(weeks, { left, top, width, height }) {
  const totals = monthlyTotals(weeks);
  const max = Math.max(1, ...totals.map((t) => t.total));
  const niceMax = Math.ceil(max / 50) * 50 || 50;
  const stepX = totals.length > 1 ? width / (totals.length - 1) : 0;

  const points = totals.map((t, i) => ({
    x: left + i * stepX,
    y: top + height - (t.total / niceMax) * height,
  }));

  const line = smoothPath(points);
  const baseline = top + height;
  const area = `${line} L ${points[points.length - 1].x.toFixed(1)} ${baseline} L ${points[0].x.toFixed(1)} ${baseline} Z`;

  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const y = top + height - f * height;
      const val = Math.round(f * niceMax);
      return `<line x1="${left}" y1="${y.toFixed(1)}" x2="${left + width}" y2="${y.toFixed(1)}" stroke="${graphTheme.text}" stroke-opacity="0.15" stroke-dasharray="2 3" />
      <text x="${left + width + 6}" y="${(y + 3).toFixed(1)}" class="axis">${val}</text>`;
    })
    .join('');

  const dots = points
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="2.5" fill="${graphTheme.text}" />`)
    .join('');

  return `
  <defs>
    <linearGradient id="activityArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${graphTheme.title}" stop-opacity="0.5" />
      <stop offset="100%" stop-color="${graphTheme.title}" stop-opacity="0" />
    </linearGradient>
  </defs>
  ${gridLines}
  <path d="${area}" fill="url(#activityArea)" stroke="none" />
  <path d="${line}" fill="none" stroke="${graphTheme.text}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
  ${dots}`;
}

export function renderActivity({ login, weeks }) {
  const cols = weeks.length;
  const gridWidth = cols * STEP;
  const gridLeft = 25;
  const gridTop = 50;
  const gridHeight = 7 * STEP;
  const width = gridWidth + 60;
  const height = gridTop + gridHeight + 25;

  const { cells, monthLabels } = heatmapCells(weeks, gridLeft, gridTop);
  const chart = chartLayer(weeks, { left: gridLeft, top: gridTop, width: gridWidth, height: gridHeight });

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${graphTheme.title}; }
    .small { font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${graphTheme.text}; opacity: 0.6; }
    .axis { font: 400 9px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${graphTheme.text}; opacity: 0.6; }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="25" y="30" class="title">${escapeXml(login)}'s Contribution Activity</text>
  ${monthLabels}
  ${cells}
  ${chart}
</svg>`;
}
