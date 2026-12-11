import { card, formatNumber, formatDate } from './svg.mjs';
import { theme } from './theme.mjs';

function column(x, width, big, label, range) {
  return `
  <g transform="translate(${x}, 0)">
    <text x="${width / 2}" y="95" text-anchor="middle" class="big">${formatNumber(big)}</text>
    <text x="${width / 2}" y="118" text-anchor="middle" class="text">${label}</text>
    <text x="${width / 2}" y="136" text-anchor="middle" class="small">${range}</text>
  </g>`;
}

export function computeStreaks(days) {
  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;
  let totalContributions = 0;

  for (const day of days) {
    totalContributions += day.contributionCount;
    if (day.contributionCount > 0) {
      if (run === 0) runStart = day.date;
      run++;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
    }
  }

  let current = 0;
  let currentStart = null;
  let i = days.length - 1;
  // A day that hasn't happened yet (today, with 0 so far) doesn't break the streak.
  if (days[i] && days[i].contributionCount === 0) i--;
  for (; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      current++;
      currentStart = days[i].date;
    } else {
      break;
    }
  }
  const currentEnd = current > 0 ? days[days.length - 1].date : null;

  return {
    totalContributions,
    current,
    currentStart,
    currentEnd,
    longest,
    longestStart,
    longestEnd,
  };
}

export function renderStreak({ login, firstDay, lastDay, streaks }) {
  const width = 480;
  const height = 150;
  const colWidth = width / 3;

  const totalRange = `${formatDate(firstDay)} - Present`;
  const currentRange = streaks.current > 0
    ? `${formatDate(streaks.currentStart)} - Present`
    : 'No active streak';
  const longestRange = streaks.longest > 0
    ? `${formatDate(streaks.longestStart)} - ${formatDate(streaks.longestEnd)}`
    : '-';

  const body = `
  <line x1="${colWidth}" y1="50" x2="${colWidth}" y2="140" stroke="${theme.barBg}" />
  <line x1="${colWidth * 2}" y1="50" x2="${colWidth * 2}" y2="140" stroke="${theme.barBg}" />
  ${column(0, colWidth, streaks.totalContributions, 'Total Contributions', totalRange)}
  ${column(colWidth, colWidth, streaks.current, 'Current Streak 🔥', currentRange)}
  ${column(colWidth * 2, colWidth, streaks.longest, 'Longest Streak', longestRange)}
  `;

  return card(`${login}'s GitHub Streak`, width, height, body);
}
