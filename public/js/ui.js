// Utilitários de interface: escape, formatação, ícones, janelas, toasts, selo e gráficos SVG.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const nf = new Intl.NumberFormat('pt-BR');
const nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const cf = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const fmt = {
  n: (v) => nf.format(Math.round(v || 0)),
  n1: (v) => nf1.format(v || 0),
  pct: (v) => `${Math.round((v || 0) * 100)}%`,
  money: (v) => cf.format(v || 0),
  date: (t) => (t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '') : '—'),
  dateY: (t) => (t ? new Date(t).toLocaleDateString('pt-BR') : '—'),
  dt: (t) => (t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'),
  weekday: (t) => new Date(t).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).replace(/\./g, ''),
  rel(t) {
    if (!t) return '—';
    const d = (Date.now() - t) / 1000;
    if (d < 60) return 'agora';
    if (d < 3600) return `há ${Math.floor(d / 60)} min`;
    if (d < 86400) return `há ${Math.floor(d / 3600)} h`;
    if (d < 86400 * 7) return `há ${Math.floor(d / 86400)} d`;
    return fmt.date(t);
  },
  hours(h) { if (h < 1) return `${Math.round(h * 60)} min`; if (h < 48) return `${nf1.format(h)} h`; return `${nf1.format(h / 24)} d`; },
};
export const initials = (name) => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

// Ícones em traço (estilo SF Symbols)
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.6c2.6.2 4.4 1.9 5.3 4.6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/>',
  printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  bell: '<path d="M18 16V11a6 6 0 1 0-12 0v5l-2 2h16z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  xCircle: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  logout: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="3"/><rect x="14" y="4" width="6" height="6" rx="3"/><rect x="4" y="14" width="6" height="6" rx="3"/><rect x="14" y="14" width="6" height="6" rx="3"/>',
  counter: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8 9v6M12 9v6M16 9v6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  shoe: '<path d="M2.5 16.5V12c0-1.5 1-3 2.5-3.2L8 8.5l1-3.5h3.5c.5 2.5 2.5 4.5 5.5 5.3l2.4.7c1 .3 1.6 1.2 1.6 2.2v3.3z"/><path d="M2.5 16.5h19v2.5h-19zM10 9l2-.8M10.6 11.3l2-.8"/>',
  boot: '<path d="M7 3h7v7.5l5.2 1.8c1 .4 1.8 1.4 1.8 2.5V17H3v-4c1.5 0 2.5-1 3-2.5z"/><path d="M3 17h18v3H3zM9.5 6h3M9.5 9h3"/>',
  shirt: '<path d="M8.5 3.5 4 6 2.5 10.5l3 1.3L7 10.2V21h10V10.2l1.5 1.6 3-1.3L20 6l-4.5-2.5c-.6 1.5-2 2.3-3.5 2.3s-2.9-.8-3.5-2.3z"/>',
  pants: '<path d="M6 3h12l1.5 18h-5L12 10l-2.5 11h-5z"/><path d="M6 6.5h12"/>',
  camera: '<path d="M3 8.5c0-1.1.9-2 2-2h2.2L8.8 4h6.4l1.6 2.5H19c1.1 0 2 .9 2 2V18c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2z"/><circle cx="12" cy="13" r="3.8"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 9"/>',
  doc: '<path d="M6 2.5h8l5 5V21.5H6z"/><path d="M14 2.5v5h5M9 13h7M9 17h5"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2.5 3.5h2.8l2.4 11.5h10.6L21 7H6.3"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  ruler: '<rect x="2" y="7" width="20" height="10" rx="2"/><path d="M6 7v4M10 7v3M14 7v4M18 7v3"/>',
  send: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',
  pen: '<path d="M3 20c3-1 4-4 6-4s1 3 4 3 4-3 7-3"/><path d="M14 3.5l3 3-7.5 7.5H6.5v-3z"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5 20 18M8.5 16.5 20 6"/>',
};
export function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

// Marca do app: calçado em um círculo azul Electrolux
export function brandMark(size = 34) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="bm-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B3A78"/><stop offset="1" stop-color="#041E41"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#bm-g)"/><g transform="translate(9 11) scale(1.25)" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${P.shoe}</g></svg>`;
}

// ---------- Toasts ----------
export function toast(text, kind = 'ok') {
  let host = $('.toasts');
  if (!host) { host = document.createElement('div'); host.className = 'toasts'; host.setAttribute('role', 'status'); document.body.appendChild(host); }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.innerHTML = `${icon(kind === 'err' ? 'xCircle' : kind === 'info' ? 'info' : 'checkCircle')}<span>${esc(text)}</span>`;
  host.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .3s, transform .3s'; el.style.opacity = '0'; el.style.transform = 'translateY(-8px)'; setTimeout(() => el.remove(), 320); }, kind === 'err' ? 4200 : 2800);
}

// ---------- Janelas (macOS no desktop, sheet no iPhone) ----------
const stack = [];
export function openWindow({ title, body, foot = '', wide = false, onMount, onClose }) {
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.innerHTML = `<div class="window ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="titlebar">
      <div class="lights"><button class="l-close" data-close aria-label="Fechar">${icon('x')}</button><button class="l-min" data-close aria-label="Minimizar" tabindex="-1">${icon('back')}</button><button class="l-max" tabindex="-1" aria-hidden="true">${icon('plus')}</button></div>
      <div><div class="grabber"></div><div class="wtitle">${esc(title)}</div></div>
      <button class="btn btn-icon btn-sm sheet-close" data-close aria-label="Fechar">${icon('x')}</button>
    </div>
    <div class="window-body">${body}</div>
    ${foot ? `<div class="window-foot">${foot}</div>` : ''}
  </div>`;
  const win = scrim.firstElementChild;
  const close = () => { if (!scrim.isConnected) return; scrim.remove(); stack.splice(stack.indexOf(close), 1); onClose?.(); };
  scrim.addEventListener('click', (e) => { if (e.target === scrim || e.target.closest('[data-close]')) close(); });
  // Arrastar para baixo fecha o sheet no celular
  let y0 = null;
  win.querySelector('.titlebar').addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  win.querySelector('.titlebar').addEventListener('touchmove', (e) => { if (y0 == null) return; const dy = Math.max(0, e.touches[0].clientY - y0); win.style.transform = `translateY(${dy}px)`; }, { passive: true });
  win.querySelector('.titlebar').addEventListener('touchend', (e) => { const dy = e.changedTouches[0].clientY - (y0 ?? 0); y0 = null; if (dy > 110) close(); else win.style.transform = ''; });
  document.body.appendChild(scrim);
  stack.push(close);
  const first = win.querySelector('.window-body input, .window-body select, .window-body textarea');
  if (first && window.matchMedia('(min-width: 641px)').matches) setTimeout(() => first.focus(), 60);
  onMount?.(win, close);
  return { win, close };
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && stack.length) stack[stack.length - 1](); });
export function closeAllWindows() { [...stack].reverse().forEach((c) => c()); }

export function confirmWindow({ title, message, confirmLabel = 'Confirmar', danger = false, typeToConfirm = null }) {
  return new Promise((resolve) => {
    let done = false;
    const { close } = openWindow({
      title,
      body: `<p style="margin:0">${message}</p>${typeToConfirm ? `<div class="field"><label for="ttc">Digite <b>${esc(typeToConfirm)}</b> para confirmar</label><input id="ttc" class="input" autocomplete="off"></div>` : ''}`,
      foot: `<button class="btn" data-close>Cancelar</button><button class="btn ${danger ? 'btn-danger-solid' : 'btn-primary'}" id="cw-ok" ${typeToConfirm ? 'disabled' : ''}>${esc(confirmLabel)}</button>`,
      onMount(win, close) {
        const ok = win.querySelector('#cw-ok');
        if (typeToConfirm) win.querySelector('#ttc').addEventListener('input', (e) => { ok.disabled = e.target.value.trim() !== typeToConfirm; });
        ok.addEventListener('click', () => { done = true; close(); resolve(true); });
      },
      onClose() { if (!done) resolve(false); },
    });
  });
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copiado'); return true; }
  catch { toast('Selecione e copie o texto manualmente.', 'info'); return false; }
}

// ---------- Gráficos ----------
function niceMax(v) {
  if (v <= 0) return 4;
  if (v <= 20) return Math.ceil(v / 4) * 4;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  const n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return Math.max(4, n * p);
}
export const chartWidth = () => (window.innerWidth < 640 ? 400 : 720);
function roundedTop(x, y, w, h, r) {
  if (h <= 0) return '';
  r = Math.min(r, h);
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}
// Barras mensais empilhadas: series = [{ label, parts: [{ v, cls, name }], tip }]
export function barChart(series, { aria = 'Gráfico de barras', unit = '', fmtV = fmt.n1 } = {}) {
  const W = chartWidth(), H = W < 500 ? 230 : 240, padL = 36, padR = 8, padT = 16, padB = 30;
  const totals = series.map((s) => s.parts.reduce((a, p) => a + p.v, 0));
  const max = niceMax(Math.max(...totals, 1));
  const iw = W - padL - padR, ih = H - padT - padB, bw = iw / Math.max(1, series.length);
  const y = (v) => padT + ih - (v / max) * ih;
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = (max / 4) * i, yy = y(v); g += `<line class="grid-line" x1="${padL}" x2="${W - padR}" y1="${yy}" y2="${yy}"/><text x="${padL - 8}" y="${yy + 4}" text-anchor="end">${fmtV(v)}</text>`; }
  let bars = '', xl = '', hits = '';
  const tips = [];
  series.forEach((s, i) => {
    const x = padL + i * bw + bw * 0.2, w = bw * 0.6;
    let acc = 0;
    s.parts.forEach((p, j) => {
      if (p.v <= 0) return;
      const top = y(acc + p.v), h = y(acc) - top;
      const isTop = s.parts.slice(j + 1).every((q) => q.v <= 0);
      bars += isTop ? `<path class="bar ${p.cls || ''}" d="${roundedTop(x, top, w, h, Math.min(4, w / 2))}"/>` : `<rect class="bar ${p.cls || ''}" x="${x}" y="${top}" width="${w}" height="${h}"/>`;
      acc += p.v;
    });
    if (totals[i] > 0) bars += `<text class="label" x="${x + w / 2}" y="${y(totals[i]) - 5}" text-anchor="middle">${fmtV(totals[i])}</text>`;
    xl += `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${esc(s.label)}</text>`;
    tips.push({ x: x + w / 2, y: y(totals[i]), html: s.tip || `<b>${fmtV(totals[i])}${unit}</b>` });
    hits += `<rect class="hit" data-tip="${i}" x="${padL + i * bw}" y="${padT}" width="${bw}" height="${ih}"/>`;
  });
  return { html: `<div class="chart" data-chart><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}"><g class="axis">${g}${xl}</g>${bars}${hits}</svg></div>`, tips, W };
}
// Barras horizontais simples (distribuição por tamanho)
export function hbars(rows, { max = null } = {}) {
  const m = max || Math.max(1, ...rows.map((r) => r.v));
  return `<div class="hbars">${rows.map((r) => `<div class="hb"><span class="hb-l">${esc(r.label)}</span><span class="hb-t"><i style="width:${(r.v / m) * 100}%"></i></span><b class="hb-v">${fmt.n(r.v)}</b></div>`).join('')}</div>`;
}
// Liga tooltips por cima de um gráfico renderizado
export function bindChart(container, chart) {
  const host = container.querySelector('[data-chart]');
  if (!host) return;
  const svg = host.querySelector('svg');
  let tip = null;
  const show = (i) => {
    const t = chart.tips[i]; if (!t) return;
    const scale = svg.getBoundingClientRect().width / chart.W;
    if (!tip) { tip = document.createElement('div'); tip.className = 'tooltip'; host.appendChild(tip); }
    tip.innerHTML = t.html;
    const left = Math.min(Math.max(t.x * scale, 70), svg.getBoundingClientRect().width - 70);
    tip.style.left = `${left}px`; tip.style.top = `${Math.max(t.y * scale, 40)}px`;
  };
  svg.addEventListener('pointermove', (e) => { const r = e.target.closest('.hit'); if (r) show(+r.dataset.tip); });
  svg.addEventListener('pointerleave', () => { tip?.remove(); tip = null; });
}

export function gauge(value, max, level) {
  const r = 84, c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / Math.max(1, max)));
  const color = level === 'critical' ? 'var(--bad)' : level === 'warning' ? 'var(--warn)' : 'var(--seal)';
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${r}" fill="none" stroke="color-mix(in srgb, var(--fg) 8%, transparent)" stroke-width="14"/>
    <circle cx="100" cy="100" r="${r}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" style="transition: stroke-dasharray .8s var(--ease)"/></svg>`;
}

export function sparkline(values, w = 90, h = 26) {
  if (!values.length) return '';
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * (w - 4) + 2},${h - 3 - (v / max) * (h - 6)}`).join(' ');
  const last = pts.split(' ').pop().split(',');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--tint)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="2.6" fill="var(--tint)"/></svg>`;
}
