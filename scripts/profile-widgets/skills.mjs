import { escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';

const R1 = 160; // center -> category node
const R2 = 72; // category node -> skill node
const LABEL_RESERVE = 90;
const TOP_MARGIN = 55;
const SIDE_PADDING = 20;
const MAX_SPREAD_DEG = 58;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function labelAnchor(angleRad) {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  if (Math.abs(cosA) < 0.35) {
    return { anchor: 'middle', dx: 0, dy: sinA < 0 ? -12 : 18 };
  }
  return { anchor: cosA > 0 ? 'start' : 'end', dx: cosA > 0 ? 10 : -10, dy: 4 };
}

function node(x, y, r, fill, opacity = 1) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" fill-opacity="${opacity}" stroke="${theme.bg}" stroke-width="2" />`;
}

function label(x, y, angleRad, text, cls) {
  const { anchor, dx, dy } = labelAnchor(angleRad);
  return `<text x="${x + dx}" y="${y + dy}" text-anchor="${anchor}" class="${cls}">${escapeXml(text)}</text>`;
}

export function renderSkills({ login, categories }) {
  const radiusBudget = R1 + R2 + LABEL_RESERVE;
  const width = 2 * radiusBudget + SIDE_PADDING * 2;
  const height = TOP_MARGIN + 2 * radiusBudget + SIDE_PADDING;
  const cx = width / 2;
  const cy = TOP_MARGIN + radiusBudget;

  const n = categories.length;
  let edges = '';
  let nodes = '';

  categories.forEach((category, i) => {
    const baseAngleDeg = -90 + i * (360 / n);
    const baseAngleRad = toRad(baseAngleDeg);
    const catX = cx + R1 * Math.cos(baseAngleRad);
    const catY = cy + R1 * Math.sin(baseAngleRad);

    edges += `<line x1="${cx}" y1="${cy}" x2="${catX}" y2="${catY}" stroke="${category.accent}" stroke-width="1.5" stroke-opacity="0.6" />`;
    nodes += node(catX, catY, 9, category.accent);
    nodes += label(catX, catY, baseAngleRad, category.name, 'category');

    const count = category.items.length;
    const spread = count > 1 ? MAX_SPREAD_DEG : 0;
    const step = count > 1 ? spread / (count - 1) : 0;
    const start = -spread / 2;

    category.items.forEach((itemName, j) => {
      const angleDeg = baseAngleDeg + start + j * step;
      const angleRad = toRad(angleDeg);
      const itemX = catX + R2 * Math.cos(angleRad);
      const itemY = catY + R2 * Math.sin(angleRad);

      edges += `<line x1="${catX}" y1="${catY}" x2="${itemX}" y2="${itemY}" stroke="${category.accent}" stroke-width="1" stroke-opacity="0.35" />`;
      nodes += node(itemX, itemY, 5, category.accent, 0.85);
      nodes += label(itemX, itemY, angleRad, itemName, 'label');
    });
  });

  const center = `
  ${node(cx, cy, 17, theme.title)}
  <text x="${cx}" y="${cy + 5}" text-anchor="middle" class="initials">CK</text>`;

  const body = `${edges}${nodes}${center}`;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.title}; }
    .category { font: 600 13px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; }
    .label { font: 400 11px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; opacity: 0.8; }
    .initials { font: 700 13px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.bg}; }
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="${theme.bg}"/>
  <text x="${SIDE_PADDING}" y="35" class="title">${escapeXml(login)}'s Skills Network</text>
  ${body}
</svg>`;
}
