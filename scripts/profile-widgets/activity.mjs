import { escapeXml } from './svg.mjs';
import { theme, heatLevels } from './theme.mjs';

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function levelFor(count) {
  if (count === 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function renderActivity({ login, weeks }) {
  const cols = weeks.length;
  const gridWidth = cols * STEP;
  const width = gridWidth + 50;
  const gridTop = 50;
  const height = gridTop + 7 * STEP + 25;

  let cells = '';
  let monthLabels = '';
  let lastMonth = -1;

  weeks.forEach((week, col) => {
    const x = 25 + col * STEP;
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
      cells += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${heatLevels[level]}"><title>${escapeXml(day.date)}: ${day.contributionCount} contributions</title></rect>`;
    });
  });

  const legend = heatLevels
    .map((c, i) => `<rect x="${width - 25 - (heatLevels.length - i) * (CELL + 2)}" y="${height - 16}" width="${CELL}" height="${CELL}" rx="2" fill="${c}"/>`)
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.title}; }
    .small { font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; opacity: 0.8; }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="25" y="30" class="title">${escapeXml(login)}'s Contribution Activity</text>
  ${monthLabels}
  ${cells}
  <text x="${width - 25 - (heatLevels.length + 1) * (CELL + 2)}" y="${height - 8}" text-anchor="end" class="small">Less</text>
  ${legend}
  <text x="${width - 10}" y="${height - 8}" text-anchor="end" class="small">More</text>
</svg>`;
}
