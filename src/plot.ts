// Interaktive Schaubilder als SVG. Funktionsterme kommen als Text aus den
// Inhaltsdateien und werden mit mathjs ausgewertet.
import { compileExpr } from './expr';
import type { Plot } from './content';

const COLORS: Record<string, string> = {
  ink: 'var(--ink)',
  red: 'var(--red)',
  green: 'var(--green)',
  muted: 'var(--muted)',
  marker: 'var(--marker-strong)',
};
const col = (c?: string) => COLORS[c ?? 'ink'] ?? c ?? 'var(--ink)';

export const fmt = (v: number, digits = 2) => {
  if (!isFinite(v)) return '–';
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  return (Object.is(r, -0) ? 0 : r).toLocaleString('de-DE', { maximumFractionDigits: digits }).replace('-', '−');
};

function niceStep(range: number, target = 8) {
  const raw = range / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

const cache = new Map<string, ReturnType<typeof compileExpr>>();
export function ev(expr: string, scope: Record<string, number>): number {
  let c = cache.get(expr);
  if (!c) {
    c = compileExpr(expr);
    cache.set(expr, c);
  }
  return c(scope);
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function mountPlot(host: HTMLElement, sp: Plot) {
  const p: Record<string, number> = {};
  (sp.params ?? []).forEach((q) => (p[q.name] = q.value));

  host.classList.add('plot');
  host.innerHTML = `
    <h3 class="plot-title">${sp.titel}</h3>
    <div class="plot-canvas"><svg role="img" aria-label="Schaubild"></svg></div>
    <div class="plot-legend">${(sp.fns ?? [])
      .filter((f) => f.label)
      .map((f) => `<span><i style="--c:${col(f.color)}" class="${f.dash ? 'dash' : ''}"></i>${f.label}</span>`)
      .join('')}</div>
    <div class="plot-params"></div>
    <p class="plot-info" aria-live="polite"></p>`;
  const svgEl = host.querySelector('svg')!;
  const info = host.querySelector('.plot-info') as HTMLElement;
  const params = host.querySelector('.plot-params') as HTMLElement;

  for (const q of sp.params ?? []) {
    const digits = q.step < 1 ? 1 : 0;
    const label = document.createElement('label');
    label.className = 'param';
    label.innerHTML = `<span class="pname"><i>${q.name === 'alpha' ? 'α' : q.name === 'x0' ? 'x<sub>0</sub>' : esc(q.name)}</i></span>
      <input type="range" min="${q.min}" max="${q.max}" step="${q.step}" value="${q.value}">
      <output>${fmt(q.value, digits)}</output>`;
    const input = label.querySelector('input')!;
    const out = label.querySelector('output')!;
    const sync = () => {
      const pct = ((+input.value - q.min) / (q.max - q.min)) * 100;
      input.style.setProperty('--fill', pct + '%');
    };
    input.addEventListener('input', () => {
      p[q.name] = +input.value;
      out.textContent = fmt(p[q.name], digits);
      sync();
      draw();
    });
    sync();
    params.appendChild(label);
  }

  function draw() {
    const W = Math.max(260, Math.round(host.querySelector('.plot-canvas')!.clientWidth));
    const H = sp.type === 'circle' ? Math.min(W, 360) : Math.round(W * (W < 560 ? 0.8 : 0.56));
    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svgEl.setAttribute('height', String(H));
    let s = '';

    if (sp.type === 'circle') {
      s = drawCircle(W, H, p.alpha ?? 0);
    } else {
      const [x0, x1] = sp.xr;
      const [y0, y1] = sp.yr;
      const X = (x: number) => ((x - x0) / (x1 - x0)) * W;
      const Y = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
      const sx = niceStep(x1 - x0, W < 400 ? 6 : 9);
      const sy = niceStep(y1 - y0, 7);
      // Raster
      s += '<g class="grid">';
      for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) s += `<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}"/>`;
      for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) s += `<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}"/>`;
      s += '</g>';
      // Achsen
      const ax = Math.min(H - 1, Math.max(1, Y(0)));
      const ay = Math.min(W - 1, Math.max(1, X(0)));
      s += `<g class="axes"><line x1="0" y1="${ax}" x2="${W}" y2="${ax}"/><line x1="${ay}" y1="0" x2="${ay}" y2="${H}"/>
        <path d="M${W - 8} ${ax - 4} L${W} ${ax} L${W - 8} ${ax + 4}"/><path d="M${ay - 4} 8 L${ay} 0 L${ay + 4} 8"/></g>`;
      s += '<g class="ticks">';
      for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx)
        if (Math.abs(x) > 1e-9 && X(x) < W - 14 && X(x) > 12) s += `<text x="${X(x)}" y="${Math.min(H - 4, ax + 15)}" text-anchor="middle">${fmt(x)}</text>`;
      for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy)
        if (Math.abs(y) > 1e-9 && Y(y) > 12) s += `<text x="${Math.min(W - 4, ay - 5)}" y="${Y(y) + 4}" text-anchor="end">${fmt(y)}</text>`;
      s += `<text class="axis-name" x="${W - 4}" y="${ax - 8}" text-anchor="end">x</text><text class="axis-name" x="${ay + 8}" y="13">y</text></g>`;
      // Asymptote
      if (sp.asym) {
        const a = ev(sp.asym, p);
        if (isFinite(a)) s += `<line class="asym" x1="0" y1="${Y(a)}" x2="${W}" y2="${Y(a)}"/>`;
      }
      // Funktionen
      for (const f of sp.fns ?? []) {
        let d = '';
        let pen = false;
        let last = 0;
        const n = Math.round(W * 1.5);
        for (let i = 0; i <= n; i++) {
          const x = x0 + (i / n) * (x1 - x0);
          if (f.domain && (x < f.domain[0] || x > f.domain[1])) { pen = false; continue; }
          const y = ev(f.f, { ...p, x });
          const py = Y(y);
          if (!isFinite(py) || Math.abs(py) > 5 * H) { pen = false; continue; }
          const px = (i / n) * W;
          d += !pen || Math.abs(py - last) > 3 * H ? `M${px.toFixed(1)} ${py.toFixed(1)}` : `L${px.toFixed(1)} ${py.toFixed(1)}`;
          pen = true;
          last = py;
        }
        s += `<path class="curve${f.dash ? ' dash' : ''}" style="stroke:${col(f.color)}" d="${d}"/>`;
      }
      // Punkte
      for (const q of sp.pts ?? []) {
        const x = ev(q.x, p);
        const y = ev(q.y, p);
        if (!isFinite(x) || !isFinite(y) || x < x0 || x > x1 || y < y0 || y > y1) continue;
        const lx = Math.min(X(x) + 9, W - 8 * (q.label?.length ?? 0) - 4);
        s += `<circle class="pt" cx="${X(x)}" cy="${Y(y)}" r="5.5" style="fill:${col(q.color)}"/>`;
        if (q.label) s += `<text class="pt-label" x="${lx}" y="${Math.max(14, Y(y) - 9)}">${esc(q.label)}</text>`;
      }
    }
    svgEl.innerHTML = s;
    if (sp.info) info.innerHTML = sp.info.replace(/\{([^}]+)\}/g, (_, e) => fmt(ev(e, p)));
  }

  draw();
  new ResizeObserver(() => draw()).observe(host);
}

function drawCircle(W: number, H: number, deg: number) {
  const cx = W / 2;
  const cy = H / 2;
  const R = H / 2 - 30;
  const a = (deg * Math.PI) / 180;
  const px = cx + R * Math.cos(a);
  const py = cy - R * Math.sin(a);
  return `<g class="axes"><line x1="${cx - R - 16}" y1="${cy}" x2="${cx + R + 16}" y2="${cy}"/><line x1="${cx}" y1="${cy - R - 16}" x2="${cx}" y2="${cy + R + 16}"/></g>
    <circle cx="${cx}" cy="${cy}" r="${R}" class="unit"/>
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" class="curve" style="stroke:var(--green)"/>
    <line x1="${px}" y1="${cy}" x2="${px}" y2="${py}" class="curve" style="stroke:var(--red)"/>
    <line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" class="curve" style="stroke:var(--ink)"/>
    <path d="M${cx + 24} ${cy} A24 24 0 ${deg > 180 ? 1 : 0} 0 ${cx + 24 * Math.cos(a)} ${cy - 24 * Math.sin(a)}" class="curve thin" style="stroke:var(--ink)"/>
    <circle class="pt" cx="${px}" cy="${py}" r="6" style="fill:var(--ink)"/>
    <g class="ticks"><text x="${cx + R + 4}" y="${cy + 16}">1</text><text x="${cx - R - 18}" y="${cy + 16}">−1</text></g>
    <text class="pt-label" x="${Math.min(px + 10, W - 120)}" y="${Math.max(16, py - 10)}">P(cos α | sin α)</text>`;
}
