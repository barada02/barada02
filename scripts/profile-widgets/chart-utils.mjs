export function currentMonthDays(weeks, now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const days = [];
  for (const week of weeks) {
    for (const day of week.contributionDays) {
      const d = new Date(`${day.date}T00:00:00Z`);
      if (d.getUTCFullYear() === year && d.getUTCMonth() === month) {
        days.push(day);
      }
    }
  }
  return days.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function monthlyTotals(weeks) {
  const map = new Map();
  for (const week of weeks) {
    for (const day of week.contributionDays) {
      const key = day.date.slice(0, 7);
      map.set(key, (map.get(key) || 0) + day.contributionCount);
    }
  }
  return [...map.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, total]) => ({ key, total }));
}

// Catmull-Rom through the points, converted to cubic Bezier segments, for a
// smooth flowing line instead of a jagged polyline.
export function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} `;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} `;
  }
  return d;
}
