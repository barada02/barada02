// Fruchterman-Reingold style force-directed layout, computed once at build
// time (no browser/JS runtime needed at view time, since GitHub never
// executes script in a rendered README).
export function forceDirectedLayout(nodeCount, edges, { width, height, iterations = 400, seed = 42, fixed = [] }) {
  const area = width * height;
  const k = Math.sqrt(area / nodeCount) * 0.9;
  let temp = width / 8;

  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const fixedSet = new Set(fixed.map((f) => f.index));
  const pos = Array.from({ length: nodeCount }, (_, i) => {
    const f = fixed.find((x) => x.index === i);
    if (f) return { x: f.x, y: f.y };
    return {
      x: width / 2 + (rand() - 0.5) * width * 0.6,
      y: height / 2 + (rand() - 0.5) * height * 0.6,
    };
  });

  for (let iter = 0; iter < iterations; iter++) {
    const disp = Array.from({ length: nodeCount }, () => ({ x: 0, y: 0 }));

    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dx = pos[i].x - pos[j].x;
        const dy = pos[i].y - pos[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
        const force = (k * k) / dist;
        const ux = dx / dist;
        const uy = dy / dist;
        disp[i].x += ux * force;
        disp[i].y += uy * force;
        disp[j].x -= ux * force;
        disp[j].y -= uy * force;
      }
    }

    for (const [a, b] of edges) {
      const dx = pos[a].x - pos[b].x;
      const dy = pos[a].y - pos[b].y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const force = (dist * dist) / k;
      const ux = dx / dist;
      const uy = dy / dist;
      disp[a].x -= ux * force;
      disp[a].y -= uy * force;
      disp[b].x += ux * force;
      disp[b].y += uy * force;
    }

    for (let i = 0; i < nodeCount; i++) {
      if (fixedSet.has(i)) continue;
      const dx = disp[i].x;
      const dy = disp[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const lim = Math.min(dist, temp);
      pos[i].x += (dx / dist) * lim;
      pos[i].y += (dy / dist) * lim;
    }

    temp *= 0.97;
  }

  return pos;
}

// Rescale/translate a computed layout to fit within [margin, dim - margin]
// on both axes, preserving relative shape (uniform scale).
export function fitToBounds(pos, width, height, margin) {
  const xs = pos.map((p) => p.x);
  const ys = pos.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const spanX = maxX - minX || 1;
  const spanY = maxY - minY || 1;
  const targetW = width - margin * 2;
  const targetH = height - margin * 2;
  const scale = Math.min(targetW / spanX, targetH / spanY);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return pos.map((p) => ({
    x: width / 2 + (p.x - cx) * scale,
    y: height / 2 + (p.y - cy) * scale,
  }));
}
