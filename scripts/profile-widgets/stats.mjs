import { card, escapeXml, formatNumber } from './svg.mjs';

function row(y, icon, label, value) {
  return `
  <g transform="translate(0, ${y})">
    <text x="25" class="text">${icon}&#160;&#160;${escapeXml(label)}:</text>
    <text x="330" text-anchor="end" class="text bold">${formatNumber(value)}</text>
  </g>`;
}

export function renderStats({ login, totalStars, totalCommits, totalPRs, totalIssues, contributedRepos }) {
  const width = 400;
  const rows = [
    ['⭐', 'Total Stars Earned', totalStars],
    ['🟢', 'Total Commits', totalCommits],
    ['🔀', 'Total Pull Requests', totalPRs],
    ['❗', 'Total Issues', totalIssues],
    ['📦', 'Contributed to (last year)', contributedRepos],
  ];
  const height = 55 + rows.length * 32;
  const body = rows.map(([icon, label, value], i) => row(60 + i * 32, icon, label, value)).join('');
  return card(`${login}'s GitHub Stats`, width, height, body);
}
