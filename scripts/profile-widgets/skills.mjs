import { escapeXml } from './svg.mjs';
import { theme } from './theme.mjs';
import { forceDirectedLayout, fitToBounds } from './force-layout.mjs';

const WIDTH = 760;
const HEIGHT = 640;
const TOP_MARGIN = 55;
const MARGIN = 115; // room for the longest labels at the edges

function labelAnchor(dx, dy) {
  if (Math.abs(dx) < 8) {
    return { anchor: 'middle', ox: 0, oy: dy >= 0 ? 16 : -10 };
  }
  return { anchor: dx > 0 ? 'start' : 'end', ox: dx > 0 ? 9 : -9, oy: 4 };
}

function node(x, y, r, fill, opacity, pulseDelay) {
  const pulse = pulseDelay != null
    ? `<animate attributeName="r" values="${r};${r + 1.4};${r}" dur="3.4s" begin="${pulseDelay}s" repeatCount="indefinite" />`
    : '';
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" fill-opacity="${opacity}" stroke="${theme.bg}" stroke-width="2">${pulse}</circle>`;
}

function edge(x1, y1, x2, y2, color, opacity, width) {
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" />`;
}

export function renderSkills({ login, categories }) {
  // Flatten into one node list: [center, ...categories, ...skills]
  const nodeMeta = [{ kind: 'center' }];
  const catStart = 1;
  categories.forEach((cat) => nodeMeta.push({ kind: 'category', cat }));
  const skillStart = nodeMeta.length;
  const skillIndexByCat = [];
  categories.forEach((cat, ci) => {
    const indices = [];
    cat.items.forEach((label) => {
      indices.push(nodeMeta.length);
      nodeMeta.push({ kind: 'skill', label, catIndex: catStart + ci });
    });
    skillIndexByCat.push(indices);
  });

  const edges = [];
  categories.forEach((_, ci) => edges.push([0, catStart + ci]));
  skillIndexByCat.forEach((indices, ci) => {
    indices.forEach((idx) => edges.push([catStart + ci, idx]));
  });

  const rawLayout = forceDirectedLayout(nodeMeta.length, edges, {
    width: WIDTH,
    height: HEIGHT - TOP_MARGIN,
    iterations: 450,
    seed: 42,
    fixed: [{ index: 0, x: WIDTH / 2, y: (HEIGHT - TOP_MARGIN) / 2 }],
  });

  const fitted = fitToBounds(rawLayout, WIDTH, HEIGHT - TOP_MARGIN, MARGIN).map((p) => ({
    x: p.x,
    y: p.y + TOP_MARGIN,
  }));

  let edgesMarkup = '';
  let nodesMarkup = '';
  let pulseClock = 0;

  // category edges + nodes
  categories.forEach((cat, ci) => {
    const idx = catStart + ci;
    const c = fitted[0];
    const p = fitted[idx];
    edgesMarkup += edge(c.x, c.y, p.x, p.y, cat.accent, 0.55, 1.6);
  });

  skillIndexByCat.forEach((indices, ci) => {
    const catIdx = catStart + ci;
    const cp = fitted[catIdx];
    indices.forEach((idx) => {
      const p = fitted[idx];
      edgesMarkup += edge(cp.x, cp.y, p.x, p.y, categories[ci].accent, 0.3, 1);
    });
  });

  // category nodes + labels (direction away from center)
  categories.forEach((cat, ci) => {
    const idx = catStart + ci;
    const p = fitted[idx];
    const c = fitted[0];
    const { anchor, ox, oy } = labelAnchor(p.x - c.x, p.y - c.y);
    nodesMarkup += node(p.x, p.y, 9, cat.accent, 1, pulseClock);
    nodesMarkup += `<text x="${(p.x + ox).toFixed(1)}" y="${(p.y + oy).toFixed(1)}" text-anchor="${anchor}" class="category">${escapeXml(cat.name)}</text>`;
    pulseClock = (pulseClock + 0.4) % 3;
  });

  // skill nodes + labels (direction away from their category hub)
  skillIndexByCat.forEach((indices, ci) => {
    const catIdx = catStart + ci;
    const cp = fitted[catIdx];
    indices.forEach((idx) => {
      const p = fitted[idx];
      const { anchor, ox, oy } = labelAnchor(p.x - cp.x, p.y - cp.y);
      nodesMarkup += node(p.x, p.y, 5, categories[ci].accent, 0.85, pulseClock);
      nodesMarkup += `<text x="${(p.x + ox).toFixed(1)}" y="${(p.y + oy).toFixed(1)}" text-anchor="${anchor}" class="label">${escapeXml(nodeMeta[idx].label)}</text>`;
      pulseClock = (pulseClock + 0.25) % 3;
    });
  });

  const centerP = fitted[0];
  const centerMarkup = `
  ${node(centerP.x, centerP.y, 17, theme.title, 1)}
  <text x="${centerP.x.toFixed(1)}" y="${(centerP.y + 5).toFixed(1)}" text-anchor="middle" class="initials">CK</text>`;

  const body = `${edgesMarkup}${nodesMarkup}${centerMarkup}`;

  return `<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .title { font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.title}; }
    .category { font: 600 13px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; }
    .label { font: 400 11px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.text}; opacity: 0.8; }
    .initials { font: 700 13px 'Segoe UI', Ubuntu, Sans-Serif; fill: ${theme.bg}; }
  </style>
  <rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${HEIGHT - 1}" rx="10" fill="${theme.bg}"/>
  <text x="25" y="35" class="title">${escapeXml(login)}'s Skills Network</text>
  ${body}
</svg>`;
}
