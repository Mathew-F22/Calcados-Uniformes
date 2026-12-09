import { createApi } from './api.js';
import {
  STATUS, ROLE_LABEL, SHIFTS, FOOTWEAR, footwearById, PIECES, SPECIAL, SHOE_SIZES, SHIRT_SIZES, PANTS_SIZES, sizeLabel, DECLARATION_TEXT,
  OPEN_STATUSES, footwearEligibility, footwearForecast, leadStats, stageAge, itemsLabel, addMonths, DAY, shipmentInfo, missingData, guessModel,
  TERM_LOCK_TITLE, TERM_LOCK_TEXT, TERM_DATA_TITLE, TERM_DATA_TEXT, campaignFor, uniformLocked,
  UNIFORMS, ALL_ITEMS, itemById, itemPrice, itemKey, SIZE_KIND, defaultKit, shipmentReport, initialsPassword,
  codeFor, uniformsFor, ACCESS_LABEL, hasSize, footwearFor, productCodeText,
} from './core/service.js';
// código do produto (SKU do catálogo) mostrado onde antes ficava o protocolo
const prodCode = (r) => (r.source === 'manual' ? '' : productCodeText(r));
import { esc, $, $$, fmt, icon, initials, brandMark, toast, openWindow, confirmWindow, closeAllWindows, copyText, barChart, hbars, bindChart, gauge } from './ui.js';
import { compressImage } from './photos.js';

const app = $('#app');
const S = { api: null, data: null, route: '', filters: { q: '', status: 'all', kind: 'all', period: '180', team: 'all' }, wfTab: 'adm', myFilter: 'open', draft: null, photoCache: new Map(), report: null };
const role = () => S.data?.user.role;
const isManager = () => role() === 'manager';
const isAdmin = () => role() === 'admin';
const isBuyer = () => role() === 'buyer';
const isStaff = () => isManager() || isAdmin();
const roleLabel = (r) => ROLE_LABEL[r] || r;
const settings = () => S.data.settings;
const admins = () => S.data.users.filter((u) => u.role === 'admin');
const requesters = () => S.data.users.filter((u) => u.role === 'requester');
const teamName = (u) => { const o = u.ownerId && S.data.users.find((x) => x.id === u.ownerId); return o ? `${o.role === 'admin' ? 'ADM' : 'Gestor'} · ${o.name}` : (u.ownerName || 'Gestor (direto)'); };
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const elig = (userId) => footwearEligibility(userId, S.data.requests, settings());
const dateLong = (t) => (t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—');
const monthLabel = (t) => new Date(t).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
const empty = (ic, title, text) => `<div class="empty">${icon(ic)}<b>${title}</b><span>${text}</span></div>`;
const canActOn = (r) => isManager() || (isAdmin() && r.teamId === S.data.user.id);

function applyTheme(t) { if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme(lsGet('cu.theme'));
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

async function boot() {
  S.api = await createApi();
  if (/^(localhost|127\.)/.test(location.hostname)) window.__cu = S;
  if (S.api.online && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (S.api.mode === 'firebase') {
    S.needsSetup = !S.api.token && await S.api.needsSetup();
    // não redesenha enquanto há uma janela aberta ou um formulário em preenchimento (modo recenseador)
    S.api.onChange(() => { if (S.data && !document.querySelector('.scrim') && !document.querySelector('[data-hold]')) refresh().then(renderSoft).catch(() => {}); });
  }
  if (S.api.token) { try { await refresh(); } catch { await S.api.logout(); } }
  render();
  window.addEventListener('hashchange', render);
}
async function refresh() { S.data = await S.api.call('bootstrap'); return S.data; }
async function act(action, payload, okMsg) {
  try {
    const r = await S.api.call(action, payload);
    await refresh();
    if (okMsg) toast(okMsg);
    renderSoft();
    return r;
  } catch (e) {
    if (e.status === 401) { await S.api.logout(); S.data = null; closeAllWindows(); render(); }
    toast(e.message, 'err');
    throw e;
  }
}

// ---------- Rotas ----------
const unreadBadge = () => S.data.notifications.filter((n) => !n.read).length;
const REQ_ROUTES = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'solicitar', label: 'Solicitar', icon: 'plusCircle' },
  { id: 'pedidos', label: 'Pedidos', icon: 'list' },
  { id: 'avisos', label: 'Avisos', icon: 'bell', badge: unreadBadge },
  { id: 'perfil', label: 'Perfil', icon: 'person' },
];
const BUYER_ROUTES = [
  { id: 'fila', label: 'Aprovar', icon: 'inbox', section: 'Compras', desktopLabel: 'Pedidos para aprovar', badge: () => S.data.requests.filter((r) => r.status === 'buyer').length },
  { id: 'decididos', label: 'Decididos', icon: 'checkCircle' },
  { id: 'compras', label: 'Painel', icon: 'chart', desktopLabel: 'Painel de compras' },
  { id: 'documentos', label: 'Imprimir', icon: 'printer', desktopLabel: 'Central de impressão' },
  { id: 'analises', label: 'Análises', icon: 'trend', desktopLabel: 'Análises de consumo' },
  { id: 'catalogo', label: 'Catálogo', icon: 'tag', desktopLabel: 'Catálogo e contrato' },
  { id: 'avisos', label: 'Avisos', icon: 'bell', badge: unreadBadge },
  { id: 'perfil', label: 'Perfil', icon: 'person' },
];
const STAFF_ROUTES = [
  { id: 'painel', label: 'Painel', icon: 'chart', section: 'Visão geral' },
  { id: 'workflow', label: 'Workflow', icon: 'inbox', badge: () => S.data.requests.filter((r) => ['pending_adm', 'appeal'].includes(r.status)).length },
  { id: 'historico', label: 'Histórico', icon: 'list' },
  { id: 'analises', label: 'Análises', icon: 'trend', managerOnly: true, desktopLabel: 'Análises de consumo' },
  { id: 'avisos', label: 'Avisos', icon: 'bell', badge: unreadBadge, quiet: true },
  { id: 'remessas', label: 'Remessas', icon: 'pen', section: 'Remessa de uniformes', desktopLabel: 'Remessas e assinaturas', badge: () => openCampaignStats()?.pending || 0, quiet: true },
  { id: 'recenseador', label: 'Recenseador', icon: 'clipboard', desktopLabel: 'Modo recenseador' },
  { id: 'etiquetas', label: 'Etiquetas', icon: 'scissors', desktopLabel: 'Etiquetas para recortar' },
  { id: 'colaboradores', label: 'Pessoas', icon: 'people', section: 'Colaboradores', desktopLabel: 'Colaboradores' },
  { id: 'tamanhos', label: 'Relatórios', icon: 'ruler', desktopLabel: 'Relatórios de pessoal' },
  { id: 'documentos', label: 'Imprimir', icon: 'printer', desktopLabel: 'Central de impressão' },
  { id: 'equipe', label: 'Equipe', icon: 'key', managerOnly: true, desktopLabel: 'ADMs e compradores' },
  { id: 'catalogo', label: 'Catálogo', icon: 'tag', managerOnly: true, section: 'Sistema', desktopLabel: 'Catálogo e contrato' },
  { id: 'parametros', label: 'Parâmetros', icon: 'gear', managerOnly: true },
  { id: 'auditoria', label: 'Auditoria', icon: 'shield', managerOnly: true },
  { id: 'perfil', label: 'Perfil', icon: 'person', mobileOnly: true },
];
const routes = () => (isStaff() ? STAFF_ROUTES.filter((r) => !r.managerOnly || isManager()) : isBuyer() ? BUYER_ROUTES : REQ_ROUTES);
const currentRoute = () => { const h = location.hash.replace('#', ''); return routes().find((x) => x.id === h)?.id || routes()[0].id; };
const go = (id) => { if (location.hash === `#${id}`) render(); else location.hash = id; };

function render() {
  closeAllWindows();
  if (!S.data) return S.needsSetup ? renderSetup() : renderLogin();
  if (S.data.user.mustChangePassword) return renderForcePassword();
  S.route = currentRoute();
  renderShell();
}
function renderSoft() { if (!S.data || S.data.user.mustChangePassword) return render(); S.route = currentRoute(); const y = window.scrollY; renderShell(); window.scrollTo(0, y); }

function renderShell() {
  const u = S.data.user;
  const unread = unreadBadge();
  const rs = routes();
  const navItems = rs.filter((r) => !r.mobileOnly).map((r) => {
    const b = r.badge?.() || 0;
    return `${r.section ? `<div class="nav-section">${r.section}</div>` : ''}<a class="nav-item" href="#${r.id}" ${S.route === r.id ? 'aria-current="page"' : ''}>${icon(r.icon)}<span>${r.desktopLabel || r.label}</span>${b ? `<span class="badge" ${r.quiet ? 'style="background:var(--tint)"' : ''}>${b}</span>` : ''}</a>`;
  }).join('');
  const mobileIds = isStaff() ? ['painel', 'workflow', 'colaboradores', 'remessas', 'perfil'] : isBuyer() ? ['fila', 'decididos', 'analises', 'catalogo', 'perfil'] : rs.map((r) => r.id);
  const mobileTabs = rs.filter((r) => mobileIds.includes(r.id));
  const view = VIEWS[S.route]();
  const sub = isStaff() || isBuyer() ? roleLabel(u.role) : `Matrícula ${esc(u.matricula)}`;
  app.innerHTML = `
  <div class="shell">
    <aside class="sidebar">
      <div class="brand">${brandMark(34)}<div class="brand-name">Calçados e Uniformes<small>Electrolux Group · ${esc(settings().plantName)}</small></div></div>
      ${navItems}
      <div class="spacer"></div>
      ${S.api.mode === 'demo' ? `<div class="notice info small" style="margin:0 4px 8px">${icon('info')}<span>Modo demonstração: os dados ficam só neste navegador.</span></div>` : ''}
      <button class="me-chip" data-go="perfil"><div class="avatar">${esc(initials(u.name))}</div><div class="who"><b>${esc(u.name)}</b><span>${sub}</span></div></button>
    </aside>
    <main class="main">
      <div class="topbar" id="topbar">
        <div class="small-title">${esc(view.title)}</div>
        <div class="actions"><div class="view-actions">${view.actions || ''}</div><button class="btn btn-icon ${unread ? 'notif-dot' : ''}" data-go="avisos" aria-label="Avisos${unread ? ` (${unread} novos)` : ''}">${icon('bell')}</button></div>
      </div>
      <div class="page" id="page">
        <div><h1 class="large-title">${esc(view.title)}</h1>${view.sub ? `<p class="page-sub">${view.sub}</p>` : ''}</div>
        ${view.html}
      </div>
    </main>
    <nav class="tabbar" aria-label="Navegação">
      ${mobileTabs.map((r) => { const b = r.badge?.() || 0; return `<a class="tab" href="#${r.id}" ${S.route === r.id ? 'aria-current="page"' : ''}>${icon(r.icon)}<span>${r.label}</span>${b && !r.quiet ? `<span class="badge">${b}</span>` : ''}</a>`; }).join('')}
    </nav>
  </div>`;
  const tb = $('#topbar');
  const onScroll = () => tb.classList.toggle('scrolled', window.scrollY > 40);
  window.onscroll = onScroll; onScroll();
  view.mount?.($('#page'));
}

document.addEventListener('click', async (e) => {
  const goEl = e.target.closest('[data-go]');
  if (goEl) { e.preventDefault(); go(goEl.dataset.go); return; }
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const fn = ACTIONS[a.dataset.action];
  if (fn) { e.preventDefault(); fn(a.dataset, a); }
});

// ---------- Login ----------
function heroArt() {
  const items = [['shoe', 40, 60, 120], ['shirt', 250, 30, 110], ['pants', 300, 230, 120], ['boot', 60, 300, 130], ['shoe', 220, 420, 90]];
  return `<svg class="seal-cloud" width="440" height="560" viewBox="0 0 440 560" aria-hidden="true">${items.map(([ic, x, y, s], i) => `<g transform="translate(${x} ${y})" opacity="${0.35 + (i % 3) * 0.12}"><rect width="${s}" height="${s}" rx="${s * 0.28}" fill="rgba(255,255,255,.10)"/><g transform="translate(${s * 0.2} ${s * 0.2}) scale(${(s * 0.6) / 24})" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icon(ic).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></g>`).join('')}</svg>`;
}
function loginShell(left, right) {
  return `<div class="login"><section class="login-hero"><div class="wordmark">${brandMark(30)} Electrolux Group</div>${heroArt()}${left}<div class="foot">Segurança do Trabalho · For better living</div></section><section class="login-pane">${right}</section></div>`;
}
function renderLogin() {
  const demo = S.api.mode === 'demo';
  app.innerHTML = loginShell(`<div style="position:relative;display:grid;gap:14px"><h1>Seu EPI em dia, sem papel e sem fila.</h1><p>Peça calçado e uniforme pelo celular, mande as fotos e acompanhe cada etapa até a retirada.</p></div>`,
    `<form class="login-card" id="login-form" autocomplete="on">
      <div><h2>Entrar</h2><div class="sub">Use a matrícula e a senha que a gestão cadastrou para você.</div></div>
      <div class="field"><label for="lg-m">Matrícula</label><input class="input" id="lg-m" name="username" autocomplete="username" autocapitalize="none" required value="${esc(lsGet('cu.lastMatricula') || '')}"></div>
      <div class="field"><label for="lg-p">Senha</label><input class="input" id="lg-p" name="password" type="password" autocomplete="current-password" required></div>
      <div class="error-text" id="lg-err" role="alert"></div>
      <button class="btn btn-primary btn-block" id="lg-btn" type="submit" style="min-height:50px">Entrar</button>
      <div class="hint">Esqueceu a senha? Peça ao seu ADM ou ao gestor para redefinir. Nenhum e-mail é necessário.</div>
      ${demo ? `<div class="demo-box"><b style="color:var(--fg)">Demonstração</b>Toque em um perfil para entrar com dados de exemplo.
        <div class="row"><button type="button" class="btn btn-tint btn-sm" data-demo="1001|gestor123">Gestor · 1001</button><button type="button" class="btn btn-tint btn-sm" data-demo="3001|adm123">ADM · 3001</button><button type="button" class="btn btn-tint btn-sm" data-demo="4001|compra123">Comprador · 4001</button><button type="button" class="btn btn-tint btn-sm" data-demo="2004|epi123">Colaboradora · 2004</button><button type="button" class="btn btn-tint btn-sm" data-demo="2003|epi123">Colaborador com troca liberada · 2003</button><button type="button" class="btn btn-tint btn-sm" data-demo="2015|troca4821">Primeiro acesso · 2015</button></div></div>` : ''}
    </form>`);
  const form = $('#login-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = $('#lg-m').value.trim(), p = $('#lg-p').value;
    const btn = $('#lg-btn'); btn.disabled = true; btn.textContent = 'Entrando…'; $('#lg-err').textContent = '';
    try { await S.api.login(m, p); lsSet('cu.lastMatricula', m); await refresh(); location.hash = ''; render(); }
    catch (err) { $('#lg-err').textContent = err.message; btn.disabled = false; btn.textContent = 'Entrar'; }
  });
  $$('[data-demo]').forEach((b) => b.addEventListener('click', () => { const [m, p] = b.dataset.demo.split('|'); $('#lg-m').value = m; $('#lg-p').value = p; form.requestSubmit(); }));
}
function renderSetup() {
  app.innerHTML = loginShell(`<div style="position:relative;display:grid;gap:14px"><h1>Vamos configurar o sistema.</h1><p>Crie o primeiro gestor. Depois, dentro do app, você cadastra ADMs, compradores e colaboradores com matrícula e senha.</p></div>`,
    `<form class="login-card" id="su-form">
      <div><h2>Criar gestor</h2><div class="sub">Esta tela aparece só uma vez.</div></div>
      <div class="field"><label for="su-n">Nome completo</label><input class="input" id="su-n" autocomplete="name" required></div>
      <div class="field"><label for="su-m">Matrícula</label><input class="input" id="su-m" autocomplete="username" autocapitalize="none" required></div>
      <div class="field"><label for="su-p">Senha</label><input class="input" id="su-p" type="password" autocomplete="new-password" required minlength="6"><span class="hint">Pelo menos 6 caracteres, com letras e números.</span></div>
      <div class="field"><label for="su-p2">Repita a senha</label><input class="input" id="su-p2" type="password" autocomplete="new-password" required></div>
      <div class="error-text" id="su-err" role="alert"></div>
      <button class="btn btn-primary btn-block" id="su-btn" style="min-height:50px">Criar e entrar</button>
    </form>`);
  $('#su-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('#su-p').value !== $('#su-p2').value) { $('#su-err').textContent = 'As senhas não são iguais.'; return; }
    const btn = $('#su-btn'); btn.disabled = true; btn.textContent = 'Criando…'; $('#su-err').textContent = '';
    try { await S.api.setup({ name: $('#su-n').value, matricula: $('#su-m').value, password: $('#su-p').value }); S.needsSetup = false; lsSet('cu.lastMatricula', $('#su-m').value.trim()); await refresh(); location.hash = ''; render(); toast('Sistema configurado'); }
    catch (err) { $('#su-err').textContent = err.message; btn.disabled = false; btn.textContent = 'Criar e entrar'; if (err.status === 409) { S.needsSetup = false; render(); } }
  });
}
function renderForcePassword() {
  const u = S.data.user;
  app.innerHTML = loginShell(`<div style="display:grid;gap:14px;position:relative"><h1>Bem-vindo, ${esc(u.name.split(' ')[0])}.</h1><p>Antes de começar, crie uma senha só sua. A senha provisória deixa de funcionar assim que você salvar.</p></div>`,
    `<form class="login-card" id="fp-form">
      <div class="flex"><div class="avatar lg">${esc(initials(u.name))}</div><div><h2>Criar senha</h2><div class="sub">Matrícula ${esc(u.matricula)}</div></div></div>
      <div class="field"><label for="fp-1">Nova senha</label><input class="input" id="fp-1" type="password" autocomplete="new-password" required minlength="6"><span class="hint">Pelo menos 6 caracteres, com letras e números.</span></div>
      <div class="field"><label for="fp-2">Repita a nova senha</label><input class="input" id="fp-2" type="password" autocomplete="new-password" required></div>
      <div class="error-text" id="fp-err" role="alert"></div>
      <button class="btn btn-primary btn-block" style="min-height:50px">Salvar e continuar</button>
      <button type="button" class="btn btn-plain" id="fp-out">Sair</button>
    </form>`);
  $('#fp-out').onclick = async () => { await S.api.logout(); S.data = null; render(); };
  $('#fp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if ($('#fp-1').value !== $('#fp-2').value) { $('#fp-err').textContent = 'As senhas não são iguais.'; return; }
    try { await S.api.call('changeOwnPassword', { next: $('#fp-1').value }); await refresh(); toast('Senha criada'); location.hash = u.role === 'requester' && !u.sizes?.shoe ? 'perfil' : ''; render(); if (u.role === 'requester' && !u.sizes?.shoe) setTimeout(() => sizesForm(S.data.user), 300); }
    catch (err) { $('#fp-err').textContent = err.message; }
  });
}

// ---------- Componentes ----------
const pill = (status) => `<span class="pill ${status}">${STATUS[status] || status}</span>`;
const extraPill = (r) => (r.extraordinary ? `<span class="pill extra">${icon('bolt')}Extraordinário</span>` : '');
const specialPill = (r) => (r.special ? `<span class="pill special">${r.special.mode === 'declaration' ? 'Declaração de laudo' : 'Botton/laudo anexo'}</span>` : '');
const kindIcon = (r) => `<div class="kind-ic ${r.kind}">${icon(r.kind === 'uniform' ? (itemById(r.items?.[0]?.piece)?.size === 'pants' ? 'pants' : 'shirt') : (footwearById(r.items?.[0]?.model)?.type === 'bota' ? 'boot' : 'shoe'))}</div>`;
const lateTag = (r) => { const a = stageAge(r, settings()); return a && a.late ? `<span class="pill late">${fmt.n1(a.days)} d na etapa</span>` : ''; };
const FLOW = ['Solicitado', 'Requisição', 'Comprador', 'Pedido SAP', 'Disponível', 'Retirado'];
const FLOW_IDX = { pending_adm: 0, buyer: 1, approved: 2, ordered: 3, ready: 4, delivered: 5 };
function flowBar(r) {
  if (['declined', 'appeal', 'cancelled'].includes(r.status)) {
    const at = r.status === 'cancelled' ? 0 : r.declinedBy === 'buyer' ? 2 : 1;
    const label = r.status === 'appeal' ? 'Recurso' : r.status === 'cancelled' ? 'Cancelado' : 'Recusado';
    return `<div class="flow six">${FLOW.map((l, i) => (i < at ? `<div class="on"><i></i>${l}</div>` : i === at ? `<div class="bad"><i></i>${label}</div>` : '<div><i></i></div>')).join('')}</div>`;
  }
  const idx = FLOW_IDX[r.status] ?? 0;
  return `<div class="flow six">${FLOW.map((l, i) => `<div class="${i <= idx ? 'on' : ''}"><i></i>${l}</div>`).join('')}</div><div class="flow-now">Etapa ${idx + 1} de ${FLOW.length} · <b>${FLOW[idx]}</b></div>`;
}
function requestRow(r, { showUser = false, thumb = false } = {}) {
  const lead = thumb && r.photoIds?.length ? `<img class="thumb" data-thumb="${r.photoIds[0]}" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">` : kindIcon(r);
  return `<button class="row" data-action="openRequest" data-id="${r.id}" style="gap:12px">
    ${lead}
    <div class="grow"><div class="t1">${showUser ? esc(r.userName) : esc(itemsLabel(r))}</div>
    <div class="t2">${esc(r.code)} · ${showUser ? `${esc(itemsLabel(r))} · ` : ''}${fmt.dt(r.createdAt)}</div></div>
    <div class="end">${pill(r.status)}${extraPill(r)}${lateTag(r)}</div>${icon('chevron', 'chev')}
  </button>`;
}
// miniaturas carregadas aos poucos (fotos ficam fora da sincronização)
async function hydrateThumbs(root) {
  for (const img of $$('img[data-thumb]', root)) {
    const id = img.dataset.thumb;
    try { const ph = await getPhotos([id]); if (ph[0] && img.isConnected) img.src = ph[0].data; } catch {}
  }
}
async function getPhotos(ids) {
  const missing = ids.filter((id) => !S.photoCache.has(id));
  for (let i = 0; i < missing.length; i += 12) { const r = await S.api.call('getPhotos', { ids: missing.slice(i, i + 12) }); r.photos.forEach((p) => S.photoCache.set(p.id, p)); }
  return ids.map((id) => S.photoCache.get(id)).filter(Boolean);
}
function photoGridAsync(ids, label) {
  if (!ids?.length) return '';
  return `<div class="stack" style="gap:8px"><div class="list-head" style="padding:0">${label} (${ids.length})</div><div class="photo-grid" data-photos="${ids.join(',')}">${ids.map(() => `<div class="ph loading">carregando…</div>`).join('')}</div></div>`;
}
async function hydratePhotos(root) {
  for (const grid of $$('[data-photos]', root)) {
    const ids = grid.dataset.photos.split(',').filter(Boolean);
    try {
      const list = await getPhotos(ids);
      grid.innerHTML = list.length ? list.map((p) => `<div class="ph"><img src="${p.data}" alt="Foto anexada" data-zoom="${p.id}"></div>`).join('') : '<div class="muted small">Fotos indisponíveis.</div>';
    } catch (e) { grid.innerHTML = `<div class="muted small">${esc(e.message)}</div>`; }
  }
}
document.addEventListener('click', (e) => {
  const z = e.target.closest('img[data-zoom], img[data-zoomsrc]');
  if (!z) return;
  const src = z.dataset.zoomsrc ? z.src : S.photoCache.get(z.dataset.zoom)?.data || z.src;
  openWindow({ title: 'Foto', wide: true, body: `<div class="lightbox"><img src="${src}" alt="Foto ampliada"></div>` });
});
function notifCard(n) {
  const k = n.kind || 'info';
  const pills = { approved: '<span class="pill delivered">Aprovado</span>', declined: '<span class="pill declined">Recusado</span>', ready: '<span class="pill ready">Retirada</span>', extra: '<span class="pill extra">Extraordinário</span>', new: '<span class="pill pending_adm">Novo pedido</span>', forwarded: '<span class="pill buyer">Requisição</span>', sap: '<span class="pill ordered">Pedido SAP</span>', appeal: '<span class="pill appeal">Recurso</span>', size: '<span class="pill special">Tamanhos</span>', campaign: '<span class="pill buyer">Remessa</span>', delivered: '<span class="pill delivered">Retirado</span>' };
  const target = n.requestId ? `data-action="openRequest" data-id="${n.requestId}"` : k === 'campaign' && !isStaff() ? `data-action="confirmData" data-id="${n.campaignId || ''}"` : n.userRef && isStaff() ? `data-action="openUser" data-id="${n.userRef}"` : '';
  return `<button class="row" ${target} style="align-items:flex-start">
    ${n.read ? '<span style="width:8px;flex:none"></span>' : '<span style="width:8px;height:8px;margin-top:7px;border-radius:50%;background:var(--tint);flex:none"></span>'}
    <div class="grow" style="display:grid;gap:4px"><div class="flex" style="gap:8px">${pills[k] || ''}<span class="t2">${fmt.dt(n.at)}${n.decidedBy ? ` · ${esc(n.decidedBy)}` : ''}</span></div>
      <div class="t1" style="white-space:normal;font-weight:${n.read ? 500 : 650}">${esc(n.text)}</div>
      ${n.reason ? `<div class="small" style="color:var(--fg-2);white-space:normal"><b>${k === 'declined' ? 'Motivo' : k === 'appeal' ? 'Recurso' : 'Recado'}:</b> ${esc(n.reason)}</div>` : ''}</div></button>`;
}
function sizeTiles(u, { compact = false } = {}) {
  const sz = u.sizes || {};
  const tile = (ic, label, v, note) => `<div class="size-tile ${v ? '' : 'missing'}">${icon(ic)}<b>${v ? esc(v === SPECIAL ? 'Especial' : v) : 'Cadastrar'}</b><span>${label}${v === SPECIAL && note ? ` · ${esc(note)}` : ''}</span></div>`;
  return `<div class="size-tiles" ${compact ? 'style="gap:8px"' : ''}>${tile('shoe', 'Calçado (nº)', sz.shoe, sz.shoeNote)}${tile('shirt', 'Camiseta', sz.shirt, sz.shirtNote)}${tile('pants', 'Calça', sz.pants, sz.pantsNote)}</div>`;
}
const hasSizes = (u) => !!(u.sizes?.shoe && u.sizes?.shirt && u.sizes?.pants);
function eligibilityText(e) {
  if (e.open) return `Seu pedido <b>${esc(e.open.code)}</b> está em andamento: ${esc(STATUS[e.open.status].toLowerCase())}.`;
  if (!e.lastAt) return 'Nenhuma retirada de calçado registrada. Você já pode pedir pelo prazo normal.';
  if (e.eligible) return `Sua última retirada foi em <b>${dateLong(e.lastAt)}</b>. A troca pelo prazo normal está liberada.`;
  return `Última retirada em <b>${dateLong(e.lastAt)}</b>. A troca pelo prazo normal fica liberada em <b>${dateLong(e.nextAt)}</b>. Antes disso, só como pedido extraordinário.`;
}

// ---------- Views ----------
const VIEWS = {
  // ======== Colaborador ========
  inicio() {
    const u = S.data.user;
    const e = elig(u.id);
    const open = S.data.requests.filter((r) => OPEN_STATUSES.includes(r.status));
    const last = S.data.notifications.slice(0, 3);
    const installCard = !isStandalone() && S.api.online ? `<div class="install-banner">${icon('phone')}<div style="flex:1"><b>Instale o app no celular</b><p>Acesso com um toque, direto da tela inicial.</p></div><button class="btn btn-sm" data-action="install">Instalar</button></div>` : '';
    const center = e.open ? `<b style="font-size:26px">Em curso</b><span>pedido ${esc(e.open.code)}</span>` : e.eligible ? `<b style="font-size:30px">Liberada</b><span>troca de calçado</span>` : `<b>${e.daysLeft}</b><span>dias para a troca</span>`;
    return {
      title: `Olá, ${u.name.split(' ')[0]}`,
      sub: `Matrícula ${esc(u.matricula)} · ${esc(u.sector || '')}${u.shift ? ` · ${esc(u.shift)}` : ''}`,
      html: `
      ${installCard}
      ${campaignBanner(u)}
      ${!hasSizes(u) ? `<div class="notice warn">${icon('alert')}<span>Cadastre os tamanhos do seu calçado, camiseta e calça antes do primeiro pedido. <button class="btn btn-sm btn-tint" data-action="mySizes" style="margin-left:6px">Cadastrar tamanhos</button></span></div>` : ''}
      <div class="grid grid-2">
        <section class="card span-2">
          <div class="hero-stock">
            <div class="gauge">${gauge(e.progress * 100, 100, e.eligible ? 'ok' : 'warning')}<div class="center">${center}</div></div>
            <div class="stack">
              <div class="flex">${e.eligible && !e.open ? '<span class="pill level-ok">Troca no prazo liberada</span>' : e.open ? pill(e.open.status) : '<span class="pill level-warning">Dentro do prazo de uso</span>'}<span class="pill neutral">Troca a cada ${e.months} meses</span></div>
              <div class="grid grid-3" style="gap:10px">
                <div class="kpi"><span class="k-label">Última retirada</span><span class="k-value" style="font-size:22px">${e.lastAt ? fmt.date(e.lastAt) : '—'}</span><span class="k-foot">${e.last ? esc(footwearById(e.last.items?.[0]?.model)?.short || '') : 'sem registro'}</span></div>
                <div class="kpi"><span class="k-label">Próxima troca</span><span class="k-value" style="font-size:22px">${e.nextAt ? fmt.date(e.nextAt) : 'Agora'}</span><span class="k-foot">${e.nextAt ? new Date(e.nextAt).getFullYear() : 'pelo prazo normal'}</span></div>
                <div class="kpi"><span class="k-label">Calçado</span><span class="k-value" style="font-size:22px">${esc(sizeLabel(u.sizes?.shoe))}</span><span class="k-foot">número cadastrado</span></div>
              </div>
              <p style="margin:0;color:var(--fg-2)">${eligibilityText(e)}</p>
              <div class="flex">
                ${e.open ? `<button class="btn" data-action="openRequest" data-id="${e.open.id}">${icon('list')}Acompanhar pedido</button>` : e.eligible ? `<button class="btn btn-primary" data-action="startRequest" data-kind="footwear">${icon('shoe')}Pedir calçado</button>` : `<button class="btn btn-danger" data-action="startRequest" data-kind="footwear">${icon('bolt')}Pedido extraordinário de calçado</button>`}
                <button class="btn" data-action="startRequest" data-kind="uniform">${icon('shirt')}Pedir uniforme</button>
              </div>
            </div>
          </div>
        </section>
        <section class="card">
          <div class="card-head"><h3>Meus tamanhos</h3><button class="btn btn-plain btn-sm right" data-action="mySizes">Alterar</button></div>
          ${sizeTiles(u)}
          <p class="hint" style="margin:10px 0 0">${u.sizesUpdatedAt ? `Atualizado em ${fmt.dateY(u.sizesUpdatedAt)}. ` : ''}Quando você muda um tamanho, a gestão recebe um aviso.</p>
        </section>
        <section class="card">
          <div class="card-head"><h3>Em andamento</h3><button class="btn btn-plain btn-sm right" data-go="pedidos">Todos</button></div>
          ${open.length ? open.map((r) => `<button class="row" style="padding:12px 0" data-action="openRequest" data-id="${r.id}"><div class="grow stack" style="gap:8px"><div class="flex between"><b>${esc(itemsLabel(r))}</b><span class="flex">${pill(r.status)}</span></div>${flowBar(r)}${r.sapOrder ? `<div class="small muted">Pedido SAP <b class="num">${esc(r.sapOrder)}</b> · item ${r.items.map((i) => `<b class="num">${esc(i.sapItem)}</b>`).join(', ')}</div>` : prodCode(r) ? `<div class="small muted">Código do produto <b class="num">${esc(prodCode(r))}</b></div>` : ''}</div></button>`).join('')
            : empty('checkCircle', 'Nenhum pedido aberto', 'Quando você pedir, cada etapa aparece aqui.')}
        </section>
        <section class="card span-2">
          <div class="card-head"><h3>Avisos recentes</h3><button class="btn btn-plain btn-sm right" data-go="avisos">Ver todos</button></div>
          ${last.length ? `<div class="list" style="box-shadow:none;margin:0 -16px">${last.map(notifCard).join('')}</div>` : empty('bell', 'Sem avisos', 'Aprovações, recusas e números do SAP aparecem aqui.')}
        </section>
      </div>`,
    };
  },

  solicitar() {
    const u = S.data.user;
    S.draft ||= newDraft('footwear', u);
    return {
      title: S.draft.kind === 'uniform' ? 'Pedir uniforme' : 'Pedir calçado',
      sub: 'Preencha, anexe as fotos e envie. Você acompanha cada etapa em Pedidos.',
      html: `<div class="segmented" style="justify-self:start"><button data-action="draftKind" data-v="footwear" aria-pressed="${S.draft.kind === 'footwear'}">${icon('shoe', 'chev')} Calçado</button><button data-action="draftKind" data-v="uniform" aria-pressed="${S.draft.kind === 'uniform'}">${icon('shirt', 'chev')} Uniforme</button></div>
        ${S.draft.kind === 'uniform' && uniformLocked(u, S.data.campaigns) ? `<div class="notice warn">${icon('pen')}<span>Você assinou o termo de ciência da remessa em andamento. Novos pedidos e trocas de uniforme ficam bloqueados até a entrega. Em caso de defeito, fale com o seu ADM.</span></div>` : ''}
        ${requestFormHTML(u, S.draft)}`,
      mount(root) { bindRequestForm(root, u, S.draft, async (r) => { S.draft = null; go('pedidos'); setTimeout(() => ACTIONS.openRequest({ id: r.request.id }), 200); }); },
    };
  },

  pedidos() {
    const f = S.myFilter;
    const list = S.data.requests.filter((r) => (f === 'all' ? true : f === 'open' ? OPEN_STATUSES.includes(r.status) : !OPEN_STATUSES.includes(r.status)));
    return {
      title: 'Meus pedidos',
      sub: 'Histórico completo: solicitado, requisição, aprovação ou recusa, recurso, pedido SAP e retirada.',
      actions: `<button class="btn btn-primary btn-sm" data-go="solicitar">${icon('plus')}Novo</button>`,
      html: `<div class="segmented" style="justify-self:start">${[['open', 'Em andamento'], ['done', 'Encerrados'], ['all', 'Todos']].map(([k, l]) => `<button data-action="myFilter" data-v="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
        ${list.length ? `<div class="list">${list.map((r) => requestRow(r)).join('')}</div>` : `<section class="card">${empty('list', 'Nada por aqui', f === 'open' ? 'Você não tem pedidos em andamento.' : 'Seus pedidos aparecem aqui.')}</section>`}`,
    };
  },

  avisos() {
    const n = S.data.notifications;
    return {
      title: 'Avisos',
      sub: isBuyer() ? 'Pedidos que chegaram para aprovação e recursos.' : isStaff() ? 'Novos pedidos, recursos, decisões do comprador e mudanças de tamanho.' : 'Decisões, números do SAP e retirada.',
      actions: n.some((x) => !x.read) ? `<button class="btn btn-sm" data-action="markRead">${icon('check')}Marcar como lidos</button>` : '',
      html: n.length ? `<div class="list">${n.map(notifCard).join('')}</div>` : `<section class="card">${empty('bell', 'Sem avisos', 'Tudo em dia.')}</section>`,
    };
  },

  perfil() {
    const u = S.data.user;
    const theme = lsGet('cu.theme') || 'auto';
    const changes = (S.data.sizeChanges || []).filter((c) => c.userId === u.id).slice(0, 5);
    return {
      title: 'Perfil',
      html: `<div class="grid grid-2">
        <section class="card stack">
          <div class="flex" style="gap:16px"><div class="avatar lg">${esc(initials(u.name))}</div><div><h2 style="font-size:22px">${esc(u.name)}</h2><div class="muted">${roleLabel(u.role)} · matrícula ${esc(u.matricula)}</div></div></div>
          <dl class="kv"><dt>Setor</dt><dd>${esc(u.sector || '—')}</dd><dt>Turno</dt><dd>${esc(u.shift || '—')}</dd>${u.role === 'requester' ? `<dt>Time</dt><dd>${esc(u.workTeam || '—')}</dd><dt>Responsável</dt><dd>${esc(u.ownerName || 'Gestor')}</dd><dt>Modelo de calçado</dt><dd>${esc(footwearById(u.footwearModel)?.short || '—')}</dd>` : ''}<dt>Último acesso</dt><dd>${fmt.dt(u.lastLoginAt)}</dd></dl>
        </section>
        ${u.role === 'requester' ? `<section class="card stack"><div class="card-head"><h3>Tamanhos e time</h3><button class="btn btn-tint btn-sm right" data-action="mySizes">${icon('edit')}Alterar</button></div>${sizeTiles(u)}
          ${uniformLocked(u, S.data.campaigns) ? `<div class="notice info small">${icon('pen')}<span>Camiseta e calça confirmadas e assinadas para a remessa em andamento. Ficam travadas até a entrega.</span></div>` : ''}
          ${(S.data.confirmations || []).length ? `<div class="list-head" style="padding:0">Minhas assinaturas</div>${S.data.confirmations.map((c) => `<button class="row" style="padding:8px 0" data-action="viewConfirmation" data-id="${c.id}"><div class="grow"><div class="t1">${esc(c.campaignTitle)}</div><div class="t2">${fmt.dt(c.at)}${c.mode === 'census' ? ` · coletado por ${esc(c.collectedByName)}` : ''}</div></div>${icon('chevron', 'chev')}</button>`).join('')}` : ''}
          ${changes.length ? `<div class="list-head" style="padding:0">Últimas alterações</div>${changes.map((c) => `<div class="small"><b>${fmt.dt(c.at)}</b> · ${esc(c.diff.join(' · '))}</div>`).join('')}` : '<p class="hint" style="margin:0">A gestão recebe um aviso sempre que você muda um tamanho.</p>'}</section>` : ''}
        <section class="card stack">
          <div class="card-head"><h3>Trocar senha</h3></div>
          <div class="field"><label for="pf-c">Senha atual</label><input class="input" type="password" id="pf-c" autocomplete="current-password"></div>
          <div class="field"><label for="pf-n">Nova senha</label><input class="input" type="password" id="pf-n" autocomplete="new-password"><span class="hint">Pelo menos 6 caracteres, com letras e números.</span></div>
          <div class="error-text" id="pf-e"></div>
          <button class="btn" id="pf-ok">${icon('key')}Salvar nova senha</button>
        </section>
        ${isStaff() ? `<section class="card stack mobile-only-card"><div class="card-head"><h3>Mais funções</h3></div><div class="list" style="box-shadow:none;margin:0 -16px">${routes().filter((r) => !['painel', 'workflow', 'colaboradores', 'remessas', 'perfil'].includes(r.id)).map((r) => `<a class="row" href="#${r.id}">${icon(r.icon)}<div class="grow t1">${esc(r.desktopLabel || r.label)}</div>${icon('chevron', 'chev')}</a>`).join('')}</div></section>` : ''}
        <section class="card stack" style="align-content:start">
          <div class="card-head"><h3>Aparência</h3></div>
          <div class="segmented">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, l]) => `<button data-action="theme" data-v="${k}" aria-pressed="${theme === k}">${l}</button>`).join('')}</div>
          ${!isStandalone() ? `<button class="btn" data-action="install">${icon('phone')}Instalar no celular</button>` : ''}
          ${S.api.mode === 'demo' ? `<button class="btn" data-action="resetDemo">${icon('refresh')}Restaurar demonstração</button>` : ''}
          <button class="btn btn-danger" data-action="logout">${icon('logout')}Sair</button>
        </section>
      </div>`,
      mount(root) {
        $('#pf-ok', root).onclick = async () => {
          try { await S.api.call('changeOwnPassword', { current: $('#pf-c', root).value, next: $('#pf-n', root).value }); toast('Senha alterada'); $('#pf-c', root).value = ''; $('#pf-n', root).value = ''; $('#pf-e', root).textContent = ''; }
          catch (e) { $('#pf-e', root).textContent = e.message; }
        };
      },
    };
  },

  // ======== Comprador ========
  fila() {
    const list = S.data.requests.filter((r) => r.status === 'buyer').sort((a, b) => (a.admAt || a.createdAt) - (b.admAt || b.createdAt));
    const extra = list.filter((r) => r.extraordinary).length;
    return {
      title: 'Pedidos para aprovar',
      sub: `${list.length} aguardando${extra ? ` · ${extra} extraordinário${extra === 1 ? '' : 's'}` : ''} · prazo da etapa: ${settings().slaBuyerDays} dias`,
      html: list.length ? `<div class="list">${list.map((r) => requestRow(r, { showUser: true, thumb: true })).join('')}</div>` : `<section class="card">${empty('checkCircle', 'Fila vazia', 'Quando um ADM registrar uma requisição, ela aparece aqui com as fotos.')}</section>`,
      mount(root) { hydrateThumbs(root); },
    };
  },
  decididos() {
    const list = S.data.requests.filter((r) => r.buyerAt).sort((a, b) => b.buyerAt - a.buyerAt);
    const q = (S.filters.q || '').toLowerCase();
    const shown = list.filter((r) => !q || `${r.userName} ${r.code} ${prodCode(r)} ${r.sapOrder} ${itemsLabel(r)}`.toLowerCase().includes(q));
    return {
      title: 'Decididos',
      actions: `<button class="btn btn-sm" data-action="printDecided">${icon('printer')}Imprimir</button>`,
      sub: 'Pedidos que passaram pelo comprador, com a decisão e o andamento depois dela.',
      html: `<div class="toolbar"><div class="search">${icon('search')}<input class="input" id="d-q" placeholder="Buscar por nome, código, código do produto ou pedido SAP" value="${esc(S.filters.q || '')}"></div></div>
        <div class="table-wrap"><table class="data"><thead><tr><th>Decidido em</th><th>Código</th><th>Colaborador</th><th>Itens</th><th>Cód. produto</th><th>Decisão</th><th>Situação</th><th>Pedido SAP</th></tr></thead><tbody>
        ${shown.map((r) => `<tr data-action="openRequest" data-id="${r.id}"><td>${fmt.dt(r.buyerAt)}</td><td class="rcode">${codeCell(r.code)}</td><td><b>${esc(r.userName)}</b></td><td>${esc(itemsLabel(r))}</td><td class="num">${esc(prodCode(r) || '—')}</td><td>${r.buyerDecision === 'approve' ? '<span class="pill delivered">Aprovado</span>' : '<span class="pill declined">Recusado</span>'}</td><td>${pill(r.status)}</td><td class="num">${esc(r.sapOrder || '—')}</td></tr>`).join('')}</tbody></table></div>
        ${shown.length ? '' : empty('list', 'Sem decisões', '')}`,
      mount: searchMount('#d-q'),
    };
  },
  compras() {
    const st = leadStats(S.data.requests);
    const since = Date.now() - 90 * DAY;
    const approved = S.data.requests.filter((r) => r.buyerDecision === 'approve' && r.buyerAt >= since);
    return {
      title: 'Painel de compras',
      sub: 'Ritmo das aprovações e a grade aprovada nos últimos 90 dias, para planejar estoque e contratos.',
      html: `${kpiRow([
        ['Na fila', S.data.requests.filter((r) => r.status === 'buyer').length, 'aguardando decisão', 'fila'],
        ['Aprovação', st.approvalRate == null ? '—' : fmt.pct(st.approvalRate), `${st.decided} decisões em 180 dias`],
        ['Tempo de decisão', st.buyer == null ? '—' : `${fmt.n1(st.buyer)} d`, 'da requisição à decisão'],
        ['Extraordinários', st.extraordinaryShare == null ? '—' : fmt.pct(st.extraordinaryShare), 'dos pedidos'],
      ])}
      ${contractCard()}
      <div class="grid grid-2">${gradeCards(approved, 'aprovados nos últimos 90 dias')}</div>`,
    };
  },

  // ======== Gestão (gestor e ADM) ========
  painel() {
    const s = settings();
    const reqs = S.data.requests;
    const by = (st) => reqs.filter((r) => st.includes(r.status));
    const late = reqs.filter((r) => stageAge(r, s)?.late);
    const fc = footwearForecast(requesters(), reqs, s, 6);
    const chart = barChart(fc.buckets.map((b, i) => ({
      label: monthLabel(b.start),
      parts: [{ v: b.expected, name: 'troca no prazo' }, { v: Math.round(b.extra * 10) / 10, cls: 'fc', name: 'extraordinários (média)' }],
      tip: `<span class="muted">${new Date(b.start).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}${i === 0 && fc.overdue ? ` · ${fc.overdue} já liberados` : ''}</span><b>${fmt.n1(b.total)} calçados</b><span class="muted">${b.expected} no prazo + ${fmt.n1(b.extra)} extraordinários (média)</span>`,
    })), { aria: 'Previsão mensal de trocas de calçado' });
    const st = leadStats(reqs);
    const soon = requesters().filter((u) => u.active !== false).map((u) => ({ u, e: elig(u.id) })).filter((x) => !x.e.open && (!x.e.nextAt || x.e.nextAt <= Date.now() + 30 * DAY)).sort((a, b) => (a.e.nextAt || 0) - (b.e.nextAt || 0));
    const changes = (S.data.sizeChanges || []).slice(0, 6);
    const missing = requesters().filter((u) => !hasSizes(u)).length;
    const next3 = fc.buckets.slice(0, 3).flatMap((b) => b.people);
    return {
      title: 'Painel',
      sub: isAdmin() ? `Seu time: ${requesters().length} colaboradores` : `${requesters().length} colaboradores · ${admins().length} ADMs`,
      html: `${kpiRow([
        ['Aguardando ADM', by(['pending_adm', 'appeal']).length, `${by(['appeal']).length} recurso${by(['appeal']).length === 1 ? '' : 's'}`, 'workflow|adm'],
        ['Com o comprador', by(['buyer']).length, 'aprovar ou recusar', 'workflow|buyer'],
        ['Aguardando SAP', by(['approved']).length, 'informar pedido e item', 'workflow|sap'],
        ['Para retirada', by(['ordered', 'ready']).length, `${by(['ready']).length} já disponíve${by(['ready']).length === 1 ? 'l' : 'is'}`, 'workflow|pickup'],
      ])}
      ${late.length ? `<div class="notice warn">${icon('hourglass')}<span><b>${late.length} pedido${late.length === 1 ? '' : 's'} fora do prazo da etapa</b> (ADM ${s.slaAdmDays} d · comprador ${s.slaBuyerDays} d · SAP ${s.slaSapDays} d). <button class="btn btn-sm btn-plain" data-action="wfTab" data-v="late">Ver</button></span></div>` : ''}
      ${nextSteps(missing)}
      ${isManager() ? contractCard(true) : ''}
      <div class="grid grid-2">
        <section class="card span-2">
          <div class="card-head"><h3>Previsão de trocas de calçado</h3><div class="right legend"><span><i style="background:var(--brand-ink)"></i>troca no prazo (${s.footwearIntervalMonths} meses)</span><span><i style="background:var(--tint-soft);outline:1px dashed var(--tint)"></i>extraordinários (média 12 meses)</span></div></div>
          ${chart.html}
          <p class="hint" style="margin:8px 0 0">Calculado pela data da última retirada de cada colaborador + ${s.footwearIntervalMonths} meses. Quem já está liberado e ainda não pediu entra no mês atual${fc.overdue ? ` (${fc.overdue} pessoa${fc.overdue === 1 ? '' : 's'})` : ''}.</p>
        </section>
        ${gradeCards(next3.map((p) => ({ items: [{ piece: 'footwear', model: p.model, size: p.size, qty: 1 }] })), 'previstos para os próximos 3 meses', true)}
        ${shipmentCard(shipmentInfo(S.data.shipments, s), true)}
        <section class="card">
          <div class="card-head"><h3>Tempo médio por etapa</h3><span class="sub">últimos 180 dias</span></div>
          <dl class="kv">
            <dt>Pedido → requisição (ADM)</dt><dd>${st.adm == null ? '—' : `${fmt.n1(st.adm)} ${st.adm === 1 ? 'dia' : 'dias'}`}</dd>
            <dt>Requisição → decisão do comprador</dt><dd>${st.buyer == null ? '—' : `${fmt.n1(st.buyer)} ${st.buyer === 1 ? 'dia' : 'dias'}`}</dd>
            <dt>Aprovação → pedido SAP</dt><dd>${st.sap == null ? '—' : `${fmt.n1(st.sap)} ${st.sap === 1 ? 'dia' : 'dias'}`}</dd>
            <dt>Pedido → retirada (total)</dt><dd>${st.total == null ? '—' : `${fmt.n1(st.total)} ${st.total === 1 ? 'dia' : 'dias'}`}</dd>
            <dt>Aprovação pelo comprador</dt><dd>${st.approvalRate == null ? '—' : fmt.pct(st.approvalRate)}</dd>
            <dt>Pedidos extraordinários</dt><dd>${st.extraordinaryShare == null ? '—' : fmt.pct(st.extraordinaryShare)}</dd>
          </dl>
        </section>
        <section class="card">
          <div class="card-head"><h3>Troca liberada em até 30 dias</h3><span class="sub">${soon.length}</span></div>
          ${soon.length ? `<div class="list" style="box-shadow:none;margin:0 -16px">${soon.slice(0, 8).map(({ u, e }) => `<button class="row" data-action="openUser" data-id="${u.id}"><div class="avatar">${esc(initials(u.name))}</div><div class="grow"><div class="t1">${esc(u.name)}</div><div class="t2">nº ${esc(sizeLabel(u.sizes?.shoe))} · ${esc(footwearById(u.footwearModel)?.short || '—')}</div></div><div class="end">${e.eligible ? '<span class="pill level-ok">Liberada</span>' : `<span class="pill neutral">${fmt.date(e.nextAt)}</span>`}</div></button>`).join('')}</div>` : empty('calendar', 'Ninguém nos próximos 30 dias', '')}
        </section>
        <section class="card">
          <div class="card-head"><h3>Mudanças de tamanho</h3><button class="btn btn-plain btn-sm right" data-go="tamanhos">Relação</button></div>
          ${changes.length ? `<div class="list" style="box-shadow:none;margin:0 -16px">${changes.map((c) => `<button class="row" data-action="openUser" data-id="${c.userId}"><div class="grow"><div class="t1">${esc(c.userName)}</div><div class="t2" style="white-space:normal">${esc(c.diff.join(' · ') || 'cadastro atualizado')}</div></div><div class="end"><span class="small muted">${fmt.rel(c.at)}</span></div></button>`).join('')}</div>` : empty('ruler', 'Sem mudanças', 'Quando alguém alterar um tamanho, aparece aqui e nos avisos.')}
        </section>
      </div>`,
      mount(root) { bindChart(root, chart); },
    };
  },

  workflow() {
    const s = settings();
    const tabs = [
      ['adm', 'Requisição (ADM)', (r) => ['pending_adm', 'appeal'].includes(r.status)],
      ['buyer', 'Com o comprador', (r) => r.status === 'buyer'],
      ['sap', 'Pedido SAP', (r) => r.status === 'approved'],
      ['pickup', 'Retirada', (r) => ['ordered', 'ready'].includes(r.status)],
      ['late', 'Atrasados', (r) => !!stageAge(r, s)?.late],
    ];
    const cur = tabs.find((t) => t[0] === S.wfTab) || tabs[0];
    const list = S.data.requests.filter(cur[2]).sort((a, b) => a.createdAt - b.createdAt);
    const hints = {
      adm: 'Confira o pedido e as fotos. Para seguir, envie ao comprador: o código do produto do catálogo vai junto. Pedidos extraordinários dependem da sua aprovação aqui.',
      buyer: 'Aguardando o comprador aprovar ou recusar. A recusa vem sempre com justificativa.',
      sap: 'Aprovados pelo comprador. Informe o número do pedido SAP (10 caracteres) e o código do item (10 dígitos): o colaborador recebe na hora.',
      pickup: 'Pedido emitido. Libere a retirada quando o item chegar e registre a data de retirada (ela define a próxima troca de calçado).',
      late: `Pedidos parados há mais tempo que o prazo da etapa (ADM ${s.slaAdmDays} d, comprador ${s.slaBuyerDays} d, SAP ${s.slaSapDays} d).`,
    };
    const ship = shipmentInfo(S.data.shipments, s);
    return {
      title: 'Workflow',
      actions: `<button class="btn btn-sm" data-action="printPending">${icon('printer')}Imprimir pendentes</button>${cur[0] === 'pickup' ? `<button class="btn btn-primary btn-sm" data-action="shipment">${icon('box')}Remessa de uniformes</button>` : ''}`,
      sub: isAdmin() ? 'Pedidos do seu time em cada etapa.' : 'Pedidos de todos os times em cada etapa.',
      html: `<div class="segmented" style="justify-self:start">${tabs.map(([k, l, f]) => { const n = S.data.requests.filter(f).length; return `<button data-action="wfTab" data-v="${k}" aria-pressed="${cur[0] === k}">${l}${n ? ` · ${n}` : ''}</button>`; }).join('')}</div>
        <div class="notice info">${icon('info')}<span>${hints[cur[0]]}</span></div>
        ${cur[0] === 'pickup' ? shipmentCard(ship) : ''}
        ${list.length ? `<div class="list">${list.map((r) => requestRow(r, { showUser: true, thumb: true })).join('')}</div>` : `<section class="card">${empty('checkCircle', 'Nada nesta etapa', '')}</section>`}`,
      mount(root) { hydrateThumbs(root); },
    };
  },

  historico() {
    const f = S.filters;
    const since = f.period === 'all' ? 0 : Date.now() - Number(f.period) * DAY;
    const q = (f.q || '').toLowerCase();
    const rows = S.data.requests.filter((r) => (f.status === 'all' || r.status === f.status) && (f.kind === 'all' || r.kind === f.kind) && r.createdAt >= since
      && (!q || `${r.userName} ${r.matricula} ${r.code} ${prodCode(r)} ${r.sapOrder || ''} ${itemsLabel(r)}`.toLowerCase().includes(q)));
    S.histRows = rows;
    return {
      title: 'Histórico',
      sub: `${rows.length} pedido${rows.length === 1 ? '' : 's'} no filtro`,
      actions: `<button class="btn btn-sm" data-action="exportCsv">${icon('download')}CSV</button><button class="btn btn-sm" data-action="printHistory">${icon('printer')}Imprimir</button>`,
      html: `<div class="toolbar"><div class="search">${icon('search')}<input class="input" id="h-q" placeholder="Buscar por nome, matrícula, código, código do produto ou SAP" value="${esc(f.q || '')}"></div>
        <select class="input" id="h-st" style="width:auto"><option value="all">Todas as situações</option>${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <select class="input" id="h-k" style="width:auto"><option value="all">Calçado e uniforme</option><option value="footwear" ${f.kind === 'footwear' ? 'selected' : ''}>Calçado</option><option value="uniform" ${f.kind === 'uniform' ? 'selected' : ''}>Uniforme</option></select>
        <div class="segmented">${[['30', '30 d'], ['180', '6 m'], ['365', '1 ano'], ['all', 'Tudo']].map(([k, l]) => `<button data-action="period" data-v="${k}" aria-pressed="${f.period === k}">${l}</button>`).join('')}</div></div>
        <div class="table-wrap"><table class="data"><thead><tr><th>Data</th><th>Código</th><th>Colaborador</th>${isManager() ? '<th>ADM</th>' : ''}<th>Itens</th><th>Tipo</th><th>Cód. produto</th><th>Situação</th><th>Pedido SAP</th><th>Retirada</th></tr></thead><tbody>
        ${rows.map((r) => `<tr data-action="openRequest" data-id="${r.id}"><td>${fmt.dt(r.createdAt)}</td><td class="rcode">${codeCell(r.code)}</td><td><b>${esc(r.userName)}</b> <span class="muted small">${esc(r.matricula)}</span></td>${isManager() ? `<td>${esc(r.teamName || '—')}</td>` : ''}<td>${esc(itemsLabel(r))}</td><td>${r.source === 'manual' ? '<span class="pill neutral">Histórico</span>' : r.extraordinary ? extraPill(r) : '<span class="pill neutral">No prazo</span>'}</td><td class="num">${esc(prodCode(r) || '—')}</td><td>${pill(r.status)}</td><td class="num">${esc(r.sapOrder || '—')}</td><td>${r.deliveredAt ? fmt.dateY(r.deliveredAt) : '—'}</td></tr>`).join('')}</tbody></table></div>
        ${rows.length ? '' : empty('list', 'Nenhum pedido no filtro', '')}`,
      mount(root) {
        searchMount('#h-q')(root);
        $('#h-st', root).onchange = (e) => { S.filters.status = e.target.value; renderSoft(); };
        $('#h-k', root).onchange = (e) => { S.filters.kind = e.target.value; renderSoft(); };
      },
    };
  },

  colaboradores() {
    const all = requesters();
    const q = (S.filters.uq || '').toLowerCase();
    const team = isManager() ? S.filters.team : 'all';
    const inTeam = (u) => team === 'all' || (team === 'direct' ? !admins().some((a) => a.id === u.ownerId) : u.ownerId === team);
    const shown = all.filter(inTeam).filter((u) => !q || `${u.name} ${u.matricula} ${u.sector} ${u.shift} ${u.workTeam || ''}`.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
    const pick = isManager() ? (S.pick ||= new Set()) : null;
    if (pick) [...pick].forEach((id) => { if (!all.some((u) => u.id === id)) pick.delete(id); });
    const box = (u) => (pick ? `<td class="pick" data-action="pickUser" data-id="${u.id}" style="width:34px"><input type="checkbox" tabindex="-1" ${pick.has(u.id) ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--tint);pointer-events:none" aria-label="Selecionar ${esc(u.name)}"></td>` : '');
    const row = (u) => { const e = elig(u.id); const sz = u.sizes || {}; return `<tr data-action="openUser" data-id="${u.id}">
      ${box(u)}<td><b>${esc(u.name)}</b>${u.active === false ? ' <span class="pill cancelled">Inativo</span>' : ''}${u.locked ? ' <span class="pill declined">Bloqueado</span>' : ''}${u.mustChangePassword ? ' <span class="pill pending_adm">Senha provisória</span>' : ''}</td>
      <td>${esc(u.matricula)}</td><td>${esc(u.sector || '—')}${u.shift ? ` · ${esc(u.shift)}` : ''}${u.workTeam ? ` · ${esc(u.workTeam)}` : ''}</td>
      <td class="r">${esc(sizeLabel(sz.shoe))}</td><td class="r">${esc(sz.shirt === SPECIAL ? 'Esp.' : sz.shirt || '—')}</td><td class="r">${esc(sz.pants === SPECIAL ? 'Esp.' : sz.pants || '—')}</td>
      <td>${e.lastAt ? fmt.dateY(e.lastAt) : '—'}</td><td>${e.open ? pill(e.open.status) : e.eligible ? '<span class="pill level-ok">Liberada</span>' : fmt.dateY(e.nextAt)}</td><td>${fmt.rel(u.lastLoginAt)}</td></tr>`; };
    const allPicked = pick && shown.length && shown.every((u) => pick.has(u.id));
    const head = `<thead><tr>${pick ? `<th data-action="pickAllUsers" style="width:34px;cursor:pointer"><input type="checkbox" tabindex="-1" ${allPicked ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--tint);pointer-events:none" aria-label="Selecionar todos"></th>` : ''}<th>Nome</th><th>Matrícula</th><th>Setor · turno · time</th><th class="r">Calçado</th><th class="r">Camiseta</th><th class="r">Calça</th><th>Última troca</th><th>Próxima troca</th><th>Último acesso</th></tr></thead>`;
    let body;
    if (isManager() && team === 'all') {
      const groups = [...admins().map((a) => ({ key: a.id, title: `Time de ${a.name}`, sub: `ADM · ${a.shift || ''}`, list: shown.filter((u) => u.ownerId === a.id) })),
        { key: 'direct', title: 'Direto com o gestor', sub: 'sem ADM responsável', list: shown.filter((u) => !admins().some((a) => a.id === u.ownerId)) }].filter((g) => g.list.length);
      body = groups.map((g) => `<tbody><tr class="group-row"><td colspan="10"><div class="flex between"><span><button class="btn btn-sm btn-plain" data-action="pickGroup" data-v="${g.key}" style="padding:0 6px 0 0">${g.list.every((u) => pick.has(u.id)) ? 'Desmarcar' : 'Marcar'}</button><b>${esc(g.title)}</b> <span class="muted small">· ${esc(g.sub)} · ${g.list.length} pessoa${g.list.length === 1 ? '' : 's'}</span></span>${g.key !== 'direct' ? `<button class="btn btn-sm btn-plain" data-action="openUser" data-id="${g.key}">Ver ADM</button>` : ''}</div></td></tr>${g.list.map(row).join('')}</tbody>`).join('');
    } else body = `<tbody>${shown.map(row).join('')}</tbody>`;
    const teamSel = isManager() ? `<select class="input" id="u-team" style="width:auto;min-width:200px"><option value="all">Todos os times</option>${admins().map((a) => `<option value="${a.id}" ${team === a.id ? 'selected' : ''}>Time de ${esc(a.name)}</option>`).join('')}<option value="direct" ${team === 'direct' ? 'selected' : ''}>Direto com o gestor</option></select>` : '';
    return {
      title: isAdmin() ? 'Meu time' : 'Colaboradores',
      sub: isAdmin() ? `${all.length} colaborador${all.length === 1 ? '' : 'es'} cadastrados por você` : `${all.length} colaboradores em ${admins().length} times de ADM + direto com o gestor`,
      actions: `${isManager() ? `<button class="btn btn-sm" data-action="importUsers">${icon('people')}Importar colaboradores</button>` : ''}<button class="btn btn-sm" data-action="importPickups">${icon('download')}Importar retiradas</button><button class="btn btn-primary btn-sm" data-action="newUser">${icon('plus')}Novo colaborador</button>`,
      html: `<div class="toolbar"><div class="search">${icon('search')}<input class="input" id="u-q" placeholder="Buscar por nome, matrícula, setor ou turno" value="${esc(S.filters.uq || '')}"></div>${teamSel}</div>
        ${pick && pick.size ? `<div class="notice info" style="align-items:center;flex-wrap:wrap;gap:10px">${icon('people')}<span><b>${pick.size} selecionado${pick.size === 1 ? '' : 's'}</b></span>
          <select class="input" id="u-to" style="width:auto;min-width:220px">${admins().filter((a) => a.active !== false).map((a) => `<option value="${a.id}">Time de ${esc(a.name)}</option>`).join('')}<option value="">Direto com o gestor</option></select>
          <button class="btn btn-primary btn-sm" data-action="transferUsers">Transferir</button><button class="btn btn-sm btn-plain" data-action="clearPick">Limpar seleção</button></div>` : ''}
        <div class="table-wrap"><table class="data">${head}${body}</table></div>${shown.length ? '' : empty('people', 'Ninguém aqui', isAdmin() ? 'Cadastre o primeiro colaborador do seu time.' : 'Ajuste a busca ou o filtro.')}`,
      mount(root) {
        let t; $('#u-q', root).addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { S.filters.uq = e.target.value; renderSoft(); const x = $('#u-q'); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250); });
        $('#u-team', root)?.addEventListener('change', (e) => { S.filters.team = e.target.value; renderSoft(); });
      },
    };
  },

  tamanhos() {
    const R = repState();
    const rows = reportRows(R);
    const cols = Object.entries(R.cols).filter(([k, v]) => v && k !== 'missing').map(([k]) => k);
    const names = { shoe: 'Calçado', shirt: 'Camiseta', pants: 'Calça' };
    const order = { shoe: SHOE_SIZES, shirt: SHIRT_SIZES, pants: PANTS_SIZES };
    const summary = (k) => { const c = {}; rows.forEach((u) => { const v = u.sizes?.[k] || 'Sem cadastro'; c[v] = (c[v] || 0) + 1; }); return [...order[k], SPECIAL, 'Sem cadastro'].filter((v) => c[v]).map((v) => ({ label: v === SPECIAL ? 'Especial' : v, v: c[v] })); };
    const shifts = [...new Set(requesters().map((u) => u.shift).filter(Boolean))];
    const sectors = [...new Set(requesters().map((u) => u.sector).filter(Boolean))].sort();
    const changes = (S.data.sizeChanges || []).slice(0, 12);
    const missingAll = requesters().filter((u) => u.active !== false && missingData(u).length).length;
    const ncol = 4 + (isManager() ? 1 : 0) + cols.length + (R.cols.shoe ? 1 : 0) + (R.cols.missing ? 1 : 0);
    const tr = (u) => { const miss = missingData(u); return `<tr data-action="openUser" data-id="${u.id}"><td><b>${esc(u.name)}</b></td><td>${esc(u.matricula)}</td><td>${esc(u.sector || '—')}${u.shift ? ` · ${esc(u.shift)}` : ''}</td><td>${esc(u.workTeam || '—')}</td>${isManager() ? `<td>${esc(teamName(u))}</td>` : ''}${cols.map((k) => `<td>${u.sizes?.[k] ? esc(sizeLabel(u.sizes[k], u.sizes[`${k}Note`])) : '<span class="pill pending_adm">Sem cadastro</span>'}</td>`).join('')}${R.cols.shoe ? `<td>${esc(footwearById(u.footwearModel)?.short || '—')}</td>` : ''}${R.cols.missing ? `<td style="white-space:normal">${miss.length ? `<span class="pill declined">${miss.length}</span> <span class="small">${esc(miss.join(', '))}</span>` : '<span class="pill delivered">Completo</span>'}</td>` : ''}</tr>`; };
    const groups = groupRows(rows, R.group);
    const body = groups.map((g) => `<tbody>${g.title ? `<tr class="group-row"><td colspan="${ncol}"><b>${esc(g.title)}</b> <span class="muted small">· ${g.list.length} pessoa${g.list.length === 1 ? '' : 's'}</span></td></tr>` : ''}${g.list.map(tr).join('')}</tbody>`).join('');
    return {
      title: 'Relatórios de pessoal',
      sub: `${isAdmin() ? 'Seu time' : 'Todos os colaboradores'}: tamanhos, times e dados que faltam. Imprima ou salve em PDF.`,
      actions: `<button class="btn btn-sm" data-action="sizesCsv">${icon('download')}CSV</button><button class="btn btn-primary btn-sm" data-action="printSizes">${icon('printer')}Imprimir / PDF</button>`,
      html: `${missingAll ? `<div class="notice warn">${icon('alert')}<span><b>${missingAll} colaborador${missingAll === 1 ? '' : 'es'} com dados faltando</b> (tamanhos, modelo, time, linha ou turno). <button class="btn btn-sm btn-plain" data-action="repMissing">Mostrar só esses</button></span></div>` : ''}
        <section class="card stack">
          <div class="field"><span class="label">Colunas</span><div class="chip-row">${Object.entries({ ...names, missing: 'Dados faltando' }).map(([k, l]) => `<button class="chip" data-action="repCol" data-v="${k}" aria-pressed="${!!R.cols[k]}">${l}</button>`).join('')}</div></div>
          <div class="field"><span class="label">Agrupar por</span><div class="segmented" style="justify-self:start">${[['none', 'Sem grupo'], ['adm', 'Administrador'], ['team', 'Time'], ['shift', 'Turno']].map(([k, l]) => `<button data-action="repGroup" data-v="${k}" aria-pressed="${R.group === k}">${l}</button>`).join('')}</div></div>
          <div class="toolbar">
            ${isManager() ? `<select class="input" id="r-team" style="width:auto"><option value="all">Todos os ADMs</option>${admins().map((a) => `<option value="${a.id}" ${R.team === a.id ? 'selected' : ''}>ADM ${esc(a.name)}</option>`).join('')}<option value="direct" ${R.team === 'direct' ? 'selected' : ''}>Direto com o gestor</option></select>` : ''}
            <select class="input" id="r-shift" style="width:auto"><option value="all">Todos os turnos</option>${shifts.map((x) => `<option ${R.shift === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
            <select class="input" id="r-sector" style="width:auto"><option value="all">Todas as linhas</option>${sectors.map((x) => `<option ${R.sector === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
            <label class="flex" style="gap:8px;cursor:pointer"><span class="switch"><input type="checkbox" id="r-miss" ${R.onlyMissing ? 'checked' : ''}><span></span></span><span class="small">Só quem tem dados faltando</span></label>
          </div>
        </section>
        ${cols.length ? `<div class="grid grid-3">${cols.map((k) => `<section class="card"><div class="card-head"><h3>${names[k]}</h3><span class="sub">${rows.length} pessoas</span></div>${hbars(summary(k))}</section>`).join('')}</div>` : ''}
        <div class="table-wrap"><table class="data"><thead><tr><th>Nome</th><th>Matrícula</th><th>Linha · turno</th><th>Time</th>${isManager() ? '<th>Administrador</th>' : ''}${cols.map((k) => `<th>${names[k]}</th>`).join('')}${R.cols.shoe ? '<th>Modelo</th>' : ''}${R.cols.missing ? '<th>Dados faltando</th>' : ''}</tr></thead>${body}</table></div>
        ${rows.length ? '' : empty('people', 'Ninguém no filtro', '')}
        <div class="list-head">Mudanças de tamanho recentes</div>
        <div class="list">${changes.length ? changes.map((c) => `<button class="row" data-action="openUser" data-id="${c.userId}"><div class="grow"><div class="t1">${esc(c.userName)}</div><div class="t2" style="white-space:normal">${esc(c.diff.join(' · '))}${c.by !== c.userId ? ` · alterado por ${esc(c.byName)}` : ''}</div></div><div class="end"><span class="small muted">${fmt.dt(c.at)}</span></div></button>`).join('') : '<div class="row"><div class="grow t2">Nenhuma mudança registrada.</div></div>'}</div>`,
      mount(root) {
        $('#r-team', root)?.addEventListener('change', (e) => { R.team = e.target.value; renderSoft(); });
        $('#r-shift', root).onchange = (e) => { R.shift = e.target.value; renderSoft(); };
        $('#r-sector', root).onchange = (e) => { R.sector = e.target.value; renderSoft(); };
        $('#r-miss', root).onchange = (e) => { R.onlyMissing = e.target.checked; renderSoft(); };
      },
    };
  },

  // ======== Central de impressão ========
  documentos() {
    const camp = (S.data.campaigns || []).find((x) => x.status === 'open') || (S.data.campaigns || [])[0];
    const pend = S.data.requests.filter((r) => OPEN_STATUSES.includes(r.status)).length;
    const missing = requesters().filter((u) => u.active !== false && missingData(u).length).length;
    const row = (c, ic, t, d, a, meta = '') => `<button class="grow-row" ${a}><span class="app-ic lg ${c}">${icon(ic)}</span><span class="txt"><b>${t}</b><span>${d}</span></span>${meta ? `<span class="meta-r">${meta}</span>` : ''}${icon('chevron')}</button>`;
    const group = (title, rows) => `<section><div class="glist-title">${title}</div><div class="glist">${rows.join('')}</div></section>`;
    const groups = [];
    if (isStaff()) {
      groups.push(group('Pedidos', [
        row('c-orange', 'inbox', 'Pedidos pendentes', 'Nome, matrícula, data, código do produto, nº SAP, foto anexada, turno, linha e ADM', 'data-action="printPending"', `${pend}`),
        row('c-blue', 'list', 'Histórico de pedidos', 'Todos os pedidos com situação e números SAP', 'data-action="printHistory"'),
        row('c-gray', 'download', 'Planilha de pedidos (CSV)', 'Abre no Excel', 'data-action="exportCsv"'),
      ]));
      groups.push(group('Colaboradores', [
        row('c-green', 'ruler', 'Relação de tamanhos por ADM', 'Calçado, camiseta e calça de cada pessoa, com resumo por tamanho', 'data-action="docSizes" data-v="adm"'),
        row('c-teal', 'people', 'Relação de tamanhos por time', 'A mesma relação, agrupada pelo time de trabalho', 'data-action="docSizes" data-v="team"'),
        row('c-red', 'alert', 'Colaboradores com dados faltando', 'Quem ainda não tem tamanho, modelo, time, linha ou turno', 'data-action="docMissing"', `${missing}`),
        row('c-gray', 'gear', 'Escolher colunas e filtros', 'Só calçado, só uniforme, por turno, por linha…', 'data-go="tamanhos"'),
      ]));
      groups.push(group('Uniformes', [
        row('c-navy', 'clipboard', 'Relatório consolidado da remessa', 'Todos os uniformes liberados por modelo e tamanho, com código SAP, preço, montante geral, cadastrados e assinaturas', 'data-action="printConsolidated"'),
      ]));
      if (camp) groups.push(group(`Remessa ${esc(camp.code || '')}`, [
        row('c-blue', 'printer', 'Relatório + lista de assinaturas', 'Os dois documentos complementares da remessa, juntos', `data-action="printShipmentDocs" data-id="${camp.id}"`),
        row('c-indigo', 'clipboard', 'Relatório de remessa de uniformes', 'Peças, tamanhos, código do item, pessoas, preço e total', `data-action="printShipmentReport" data-id="${camp.id}"`),
        row('c-purple', 'pen', 'Lista de assinaturas', 'Por time, com tamanhos, peças e assinatura de cada um', `data-action="printSignatures" data-id="${camp.id}"`),
        row('c-teal', 'scissors', 'Etiquetas para recortar', 'Uniforme de cada pessoa junto, com código do item e nº do pedido', `data-action="lblCamp" data-id="${camp.id}"`),
      ]));
    }
    if (isManager() || isBuyer()) groups.push(group('Compras', [
      ...(isBuyer() ? [row('c-orange', 'checkCircle', 'Pedidos decididos', 'Aprovações e recusas com justificativa', 'data-action="printDecided"')] : []),
      row('c-green', 'trend', 'Análises de consumo', 'Quantidade no tempo, itens com maior saída, gasto mensal e justificativas', 'data-action="printAnalytics"'),
      row('c-navy', 'tag', 'Catálogo e contrato', 'Códigos, descrições e preços de cada item', 'data-go="catalogo"'),
    ]));
    if (isStaff() || isBuyer()) groups.push(group('Custos', [
      row('c-indigo', 'cart', 'Volume e custo das solicitações', 'Quantidade por tipo de EPI e custo de cada solicitação, colaborador por colaborador', 'data-action="printCosts"'),
    ]));
    return {
      title: 'Central de impressão',
      sub: 'Todos os relatórios e documentos num só lugar. Cada um abre para conferir antes de imprimir ou salvar em PDF.',
      html: `<div class="glist-grid">${groups.join('')}</div>`,
    };
  },

  // ======== Remessas: campanha de atualização e lista de assinaturas ========
  remessas() {
    const camps = S.data.campaigns || [];
    const c = camps.find((x) => x.id === S.campSel) || camps.find((x) => x.status === 'open') || camps[0] || null;
    const ship = shipmentInfo(S.data.shipments, settings());
    if (!c) {
      return {
        title: 'Remessas e assinaturas',
        sub: 'Avise os colaboradores antes de cada remessa: eles conferem os tamanhos e assinam até a data limite.',
        actions: `<button class="btn btn-primary btn-sm" data-action="newCampaign">${icon('send')}Avisar colaboradores</button>`,
        html: `${shipmentCard(ship)}<section class="card">${empty('pen', 'Nenhuma campanha ainda', 'Quando a próxima remessa for expedida, toque em “Avisar colaboradores”. Cada um recebe um aviso para conferir os dados e assinar até a data limite.')}</section>`,
      };
    }
    const st = campaignStats(c);
    const G = S.campGroup || 'team';
    const daysLeft = Math.ceil((c.deadline - Date.now()) / DAY);
    const rows = st.people.map((u) => ({ ...u, _conf: st.byUser.get(u.id) || null }));
    const groups = groupRows(rows, G);
    const sz = (u, k) => { const v = (u._conf?.sizes || u.sizes || {})[k]; return v ? esc(v === SPECIAL ? 'Esp.' : v) : '<span class="pill pending_adm">—</span>'; };
    const tr = (u) => `<tr ${u._conf ? `data-action="viewConfirmation" data-id="${u._conf.id}"` : ''}><td><b>${esc(u.name)}</b><div class="small muted">${esc(u.matricula)}</div></td><td>${esc((u._conf?.workTeam ?? u.workTeam) || '—')}</td><td>${esc(u.shift || '—')}</td>
      <td class="r">${sz(u, 'shirt')}</td><td class="r">${sz(u, 'pants')}</td>
      <td>${u._conf ? `<span class="pill delivered">Assinado ${fmt.date(u._conf.at)}</span>${u._conf.mode === 'census' ? '<div class="small muted">pelo recenseador</div>' : ''}` : c.status !== 'open' ? '<span class="pill cancelled">Não assinou</span>' : daysLeft < 0 ? '<span class="pill declined">Atrasado</span>' : '<span class="pill pending_adm">Pendente</span>'}</td>
      <td class="r">${u._conf ? `<button class="btn btn-sm btn-plain" data-action="viewConfirmation" data-id="${u._conf.id}">Ver</button>` : c.status === 'open' ? `<button class="btn btn-sm btn-tint" data-action="censusStart" data-id="${u.id}" data-camp="${c.id}">${icon('clipboard')}Recensear</button>` : ''}</td></tr>`;
    const canClose = c.status === 'open' && (isManager() || c.teamId === S.data.user.id);
    return {
      title: 'Remessas e assinaturas',
      sub: 'Do aviso à entrega, em seis passos. Depois de assinar, camiseta e calça ficam travadas até a entrega; o calçado não trava.',
      actions: `<button class="btn btn-sm" data-action="printSignatures" data-id="${c.id}">${icon('printer')}Lista de assinaturas</button><button class="btn btn-primary btn-sm" data-action="newCampaign">${icon('send')}Avisar colaboradores</button>`,
      html: `
        ${camps.length > 1 ? `<div class="chip-row">${camps.slice(0, 8).map((x) => `<button class="chip" data-action="campSel" data-v="${x.id}" aria-pressed="${x.id === c.id}">${esc(x.title)}${x.status === 'open' ? '' : ' · encerrada'}</button>`).join('')}</div>` : ''}
        <section class="card stack">
          <div class="card-head"><h3>${esc(c.title)}</h3><span class="pill neutral">${esc(c.code || '')}</span>${c.status === 'open' ? '<span class="pill ready">Aberta</span>' : '<span class="pill cancelled">Encerrada</span>'}<span class="sub right">${esc(c.teamName)} · aberta por ${esc(c.byName)} em ${fmt.dateY(c.createdAt)}</span>${isManager() || c.teamId === S.data.user.id ? `<button class="btn btn-sm btn-plain danger-t" data-action="deleteCampaign" data-id="${c.id}" title="Apagar esta remessa">${icon('trash')}Apagar</button>` : ''}</div>
          ${c.note ? `<div class="quote">${esc(c.note)}</div>` : ''}
          <div class="grid grid-4" style="gap:10px">
            <div class="kpi"><span class="k-label">Assinaram</span><span class="k-value">${st.signed}<small style="font-size:15px;color:var(--fg-3)"> de ${st.total}</small></span><span class="k-foot">${st.total ? fmt.pct(st.signed / st.total) : '—'}</span></div>
            <div class="kpi"><span class="k-label">Pendentes</span><span class="k-value" ${st.pending && daysLeft < 0 && c.status === 'open' ? 'style="color:var(--bad)"' : ''}>${st.pending}</span><span class="k-foot">${c.status === 'open' ? 'ainda não assinaram' : 'não assinaram'}</span></div>
            <div class="kpi"><span class="k-label">Data limite</span><span class="k-value" style="font-size:22px">${fmt.dateY(c.deadline)}</span><span class="k-foot">${c.status !== 'open' ? `encerrada em ${fmt.dateY(c.closedAt)}` : daysLeft >= 0 ? `faltam ${daysLeft} dia${daysLeft === 1 ? '' : 's'}` : `${-daysLeft} dia(s) de atraso`}</span></div>
            <div class="kpi"><span class="k-label">No recenseador</span><span class="k-value">${st.census}</span><span class="k-foot">coletados pelo ADM</span></div>
          </div>
        </section>
        ${journey(c, st, canClose)}
        ${reportCard(c)}
        <div class="flex between" style="flex-wrap:wrap;gap:10px"><div class="segmented">${[['team', 'Time'], ['adm', 'Administrador'], ['shift', 'Turno'], ['none', 'Sem grupo']].map(([k, l]) => `<button data-action="campGroup" data-v="${k}" aria-pressed="${G === k}">${l}</button>`).join('')}</div></div>
        <div class="table-wrap"><table class="data"><thead><tr><th>Colaborador</th><th>Time</th><th>Turno</th><th class="r">Camiseta</th><th class="r">Calça</th><th>Situação</th><th></th></tr></thead>
          ${groups.map((g) => `<tbody>${g.title ? `<tr class="group-row"><td colspan="7"><b>${esc(g.title)}</b> <span class="muted small">· ${g.list.filter((u) => u._conf).length} de ${g.list.length} assinaram</span></td></tr>` : ''}${g.list.map(tr).join('')}</tbody>`).join('')}</table></div>
        ${rows.length ? '' : empty('people', 'Ninguém nesta campanha', '')}
        ${shipmentCard(ship)}`,
    };
  },

  // ======== Modo recenseador ========
  recenseador() {
    const C = censusState();
    const camps = (S.data.campaigns || []).filter((x) => x.status === 'open');
    const camp = camps.find((x) => x.id === C.campaignId) || null;
    if (C.idx == null || !C.ids?.length) {
      const people = censusPeople();
      const teams = [...new Set(requesters().filter((u) => u.active !== false).map((u) => u.workTeam || ''))].sort((a, b) => (!a) - (!b) || a.localeCompare(b));
      const signed = people.filter((u) => censusSigned(u.id)).length;
      return {
        title: 'Modo recenseador',
        sub: 'Passe time por time: para cada colaborador, confira a linha, o turno, o time e os tamanhos, leia os termos e colha a assinatura na tela.',
        html: `<section class="card stack">
            <div class="grid grid-3" style="gap:12px">
              <div class="field"><label for="cs-camp">Campanha</label><select class="input" id="cs-camp">${camps.map((x) => `<option value="${x.id}" ${camp?.id === x.id ? 'selected' : ''}>${esc(x.title)} · até ${fmt.date(x.deadline)}</option>`).join('')}<option value="" ${!camp ? 'selected' : ''}>Sem campanha · só atualizar o cadastro</option></select></div>
              <div class="field"><label for="cs-team">Time</label><select class="input" id="cs-team"><option value="all">Todos os times</option>${teams.map((t) => `<option value="${esc(t || '-')}" ${C.team === (t || '-') ? 'selected' : ''}>${esc(t || 'Sem time cadastrado')}</option>`).join('')}</select></div>
              ${isManager() ? `<div class="field"><label for="cs-adm">Administrador</label><select class="input" id="cs-adm"><option value="all">Todos</option>${admins().map((a) => `<option value="${a.id}" ${C.adm === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}<option value="direct" ${C.adm === 'direct' ? 'selected' : ''}>Direto com o gestor</option></select></div>` : ''}
            </div>
            ${camp ? `<p class="hint" style="margin:0">${signed} de ${people.length} já assinaram nesta seleção. Quem já assinou pode assinar de novo, e a nova assinatura substitui a anterior.</p>` : '<div class="notice info small">' + icon('info') + '<span>Sem campanha, o recenseamento só atualiza o cadastro (sem termos nem assinatura).</span></div>'}
            <div class="flex"><button class="btn btn-primary" data-action="censusStart" ${people.length ? '' : 'disabled'}>${icon('clipboard')}${signed && camp ? 'Continuar do primeiro pendente' : 'Começar'}</button></div>
          </section>
          <div class="list">${people.map((u) => { const cf = camp && S.data.confirmations.find((x) => x.campaignId === camp.id && x.userId === u.id); const miss = missingData(u); return `<button class="row" data-action="censusStart" data-id="${u.id}"><div class="avatar">${esc(initials(u.name))}</div><div class="grow"><div class="t1">${esc(u.name)}</div><div class="t2">${esc(u.matricula)} · ${esc(u.workTeam || 'sem time')} · ${esc(u.shift || 'sem turno')}${miss.length ? ` · falta: ${esc(miss.join(', '))}` : ''}</div></div><div class="end">${cf ? `<span class="pill delivered">Assinado</span>` : camp ? '<span class="pill pending_adm">Pendente</span>' : miss.length ? `<span class="pill declined">${miss.length}</span>` : '<span class="pill delivered">Completo</span>'}</div></button>`; }).join('') || `<div class="row"><div class="grow t2">Ninguém nesta seleção.</div></div>`}</div>`,
        mount(root) {
          $('#cs-camp', root).onchange = (e) => { C.campaignId = e.target.value; renderSoft(); };
          $('#cs-team', root).onchange = (e) => { C.team = e.target.value; renderSoft(); };
          $('#cs-adm', root)?.addEventListener('change', (e) => { C.adm = e.target.value; renderSoft(); });
        },
      };
    }
    if (C.idx >= C.ids.length) {
      const done = C.ids.filter((id) => censusSigned(id)).length;
      return {
        title: 'Recenseamento concluído',
        html: `<section class="card">${empty('checkCircle', `${C.ids.length} colaborador${C.ids.length === 1 ? '' : 'es'} percorrido${C.ids.length === 1 ? '' : 's'}`, camp ? `${done} assinaram a confirmação de “${esc(camp.title)}”.` : 'Cadastros atualizados.')}<div class="flex" style="justify-content:center;margin-top:12px"><button class="btn" data-action="censusList">${icon('list')}Voltar à lista</button>${camp ? `<button class="btn btn-primary" data-action="campSel" data-v="${camp.id}" data-to="remessas">Ver assinaturas</button>` : ''}</div></section>`,
      };
    }
    const u = S.data.users.find((x) => x.id === C.ids[C.idx]);
    if (!u) { C.idx += 1; return VIEWS.recenseador(); }
    const cf = camp && S.data.confirmations.find((x) => x.campaignId === camp.id && x.userId === u.id);
    const shiftOpts = ['', ...SHIFTS, ...(u.shift && !SHIFTS.includes(u.shift) ? [u.shift] : [])];
    const teamLabel = C.team === 'all' ? 'todos os times' : C.team === '-' ? 'sem time' : `time ${C.team}`;
    return {
      title: u.name,
      sub: `Pessoa ${C.idx + 1} de ${C.ids.length} · ${esc(teamLabel)}${camp ? ` · ${esc(camp.title)}` : ''}`,
      actions: `<button class="btn btn-sm" data-action="censusList">${icon('list')}Lista</button>`,
      html: `<div data-hold class="stack" style="gap:16px">
        <div class="census-progress"><i style="width:${Math.round(((C.idx) / C.ids.length) * 100)}%"></i></div>
        ${cf ? `<div class="notice info">${icon('checkCircle')}<span>Já assinou em ${fmt.dt(cf.at)}${cf.mode === 'census' ? ` (coletado por ${esc(cf.collectedByName)})` : ''}. Se assinar de novo, a nova assinatura substitui a anterior.</span></div>` : ''}
        <div class="grid grid-2">
          <section class="card stack" style="align-content:start">
            <div class="flex" style="gap:14px"><div class="avatar lg">${esc(initials(u.name))}</div><div><h2 style="font-size:20px">${esc(u.name)}</h2><div class="muted">Matrícula ${esc(u.matricula)} · ${esc(teamName(u))}</div></div></div>
            <div class="grid grid-2" style="gap:12px">
              <div class="field"><label for="cs-sec">Linha / setor</label><input class="input" id="cs-sec" value="${esc(u.sector || '')}" list="cs-secs" maxlength="60"><datalist id="cs-secs">${[...new Set(S.data.users.map((x) => x.sector).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
              <div class="field"><label for="cs-shift">Turno</label><select class="input" id="cs-shift">${shiftOpts.map((t) => `<option value="${esc(t)}" ${u.shift === t ? 'selected' : ''}>${t ? esc(t) : 'Sem turno'}</option>`).join('')}</select></div>
            </div>
            ${sizesFields(u)}
          </section>
          <section class="card stack" style="align-content:start">
            ${camp ? `${kitFields(defaultKit(u), u).replace('Peças que você usa', 'Peças que o colaborador usa')}${termsHTML(camp, true)}<div class="field"><span class="label">Assinatura do colaborador</span><div id="cs-sig"></div></div>` : `<div class="notice info small">${icon('info')}<span>Sem campanha selecionada: salva só os dados do cadastro.</span></div>`}
            <div class="error-text" id="cs-e"></div>
            <div class="flex" style="flex-wrap:wrap">
              <button class="btn" data-action="censusMove" data-v="-1" ${C.idx === 0 ? 'disabled' : ''}>${icon('back')}Anterior</button>
              <button class="btn" data-action="censusMove" data-v="1">Pular</button>
              <button class="btn btn-primary" id="cs-ok" style="flex:1">${icon(camp ? 'pen' : 'check')}${camp ? 'Assinar e próximo' : 'Salvar e próximo'}</button>
            </div>
          </section>
        </div></div>`,
      mount(root) {
        bindSizes(root); bindKit(root);
        const pad = camp ? signaturePad($('#cs-sig', root)) : null;
        $('#cs-ok', root).onclick = async () => {
          const btn = $('#cs-ok', root); const err = $('#cs-e', root); err.textContent = '';
          const payload = { userId: u.id, campaignId: camp?.id || null, sector: $('#cs-sec', root).value, shift: $('#cs-shift', root).value, sizes: readSizes(root), footwearModel: $('#sz-model', root).value || null, workTeam: $('#sz-team', root).value };
          if (camp) {
            payload.acceptLock = $('#cf-lock', root).checked; payload.acceptData = $('#cf-data', root).checked; payload.kit = readKit(root);
            if (!payload.acceptLock || !payload.acceptData) { err.textContent = 'Marque as duas declarações depois de ler para o colaborador.'; return; }
            if (pad.isEmpty()) { err.textContent = 'Peça para o colaborador assinar no quadro.'; return; }
            payload.signature = pad.toDataURL();
          }
          btn.disabled = true;
          try { await S.api.call('confirmData', payload); await refresh(); toast(camp ? `Assinatura de ${u.name.split(' ')[0]} registrada` : 'Cadastro atualizado'); C.idx += 1; renderSoft(); window.scrollTo(0, 0); }
          catch (e) { err.textContent = e.message; btn.disabled = false; }
        };
      },
    };
  },

  // ======== Etiquetas para recortar ========
  etiquetas() {
    const L = labelState();
    const labels = buildLabels();
    const camps = S.data.campaigns || [];
    const teams = [...new Set(requesters().map((u) => u.workTeam || ''))].sort((a, b) => (!a) - (!b) || a.localeCompare(b));
    const shifts = [...new Set(requesters().map((u) => u.shift).filter(Boolean))];
    const fmtL = LABEL_FORMATS[L.size];
    const sheets = Math.ceil(labels.length / (fmtL.cols * fmtL.rows));
    const nFoot = labels.filter((x) => x.type === 'footwear').length;
    const camp = L.source.startsWith('campaign:') ? camps.find((c) => `campaign:${c.id}` === L.source) : null;
    const pickups = S.data.requests.filter((r) => ['ordered', 'ready'].includes(r.status)).length;
    const noOrder = labels.filter((x) => !x.order).length;
    return {
      title: 'Etiquetas',
      sub: 'Etiqueta de calçado separada e etiqueta de uniforme com todas as peças juntas. Cada uma traz o código do item e o nº do pedido SAP.',
      actions: `<button class="btn btn-primary btn-sm" data-action="printLabels" ${labels.length ? '' : 'disabled'}>${icon('printer')}Imprimir ${labels.length || ''}</button>`,
      html: `<section class="card stack">
          <div class="field"><span class="label">1 · De onde vêm os dados</span>
            <div class="source-grid">
              ${camps.slice(0, 3).map((c) => `<button class="source ${L.source === `campaign:${c.id}` ? 'on' : ''}" data-action="lblSource" data-v="campaign:${c.id}">${icon('pen')}<b>${esc(c.code || 'Remessa')}</b><span>${esc(c.title)} · ${S.data.confirmations.filter((x) => x.campaignId === c.id).length} assinaturas</span></button>`).join('')}
              <button class="source ${L.source === 'pickup' ? 'on' : ''}" data-action="lblSource" data-v="pickup">${icon('box')}<b>Pedidos para retirada</b><span>${pickups} pedido(s) com nº SAP</span></button>
              <button class="source ${L.source === 'current' ? 'on' : ''}" data-action="lblSource" data-v="current">${icon('people')}<b>Cadastro atual</b><span>tamanhos do perfil, pedido em branco</span></button>
            </div></div>
          <div class="grid grid-2" style="gap:12px">
            <div class="field"><span class="label">2 · Quais etiquetas</span><div class="chip-row">${[['footwear', 'Calçado (separada)'], ['uniform', 'Uniforme (peças juntas)']].map(([k, l]) => `<button class="chip" data-action="lblType" data-v="${k}" aria-pressed="${!!L.types[k]}">${l}</button>`).join('')}</div></div>
            <div class="field"><span class="label">3 · Tamanho da etiqueta</span><div class="segmented" style="justify-self:start">${Object.entries(LABEL_FORMATS).map(([k, f]) => `<button data-action="lblSize" data-v="${k}" aria-pressed="${L.size === k}">${f.name}</button>`).join('')}</div><span class="hint">${fmtL.w} × ${fmtL.h} mm · ${fmtL.cols * fmtL.rows} por folha A4</span></div>
          </div>
          <div class="toolbar">
            ${isManager() ? `<select class="input" id="lb-adm" style="width:auto"><option value="all">Todos os ADMs</option>${admins().map((a) => `<option value="${a.id}" ${L.adm === a.id ? 'selected' : ''}>ADM ${esc(a.name)}</option>`).join('')}<option value="direct" ${L.adm === 'direct' ? 'selected' : ''}>Direto com o gestor</option></select>` : ''}
            <select class="input" id="lb-team" style="width:auto"><option value="all">Todos os times</option>${teams.map((t) => `<option value="${esc(t || '-')}" ${L.team === (t || '-') ? 'selected' : ''}>${esc(t || 'Sem time')}</option>`).join('')}</select>
            <select class="input" id="lb-shift" style="width:auto"><option value="all">Todos os turnos</option>${shifts.map((x) => `<option ${L.shift === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
            <select class="input" id="lb-sort" style="width:auto">${[['team', 'Ordenar por time'], ['name', 'Ordenar por nome'], ['type', 'Calçados primeiro, depois uniformes']].map(([k, l]) => `<option value="${k}" ${L.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <div class="flex" style="flex-wrap:wrap;gap:8px"><span class="pill neutral">${labels.length} etiqueta${labels.length === 1 ? '' : 's'}</span><span class="pill neutral">${nFoot} de calçado · ${labels.length - nFoot} de uniforme</span><span class="pill neutral">${sheets} folha${sheets === 1 ? '' : 's'}</span>
            ${noOrder ? `<span class="pill pending_adm">${noOrder} sem nº de pedido: sai uma linha para preencher à mão</span>` : ''}
            ${camp && !camp.sapOrder ? `<button class="btn btn-sm btn-plain" data-action="campOrder" data-id="${camp.id}">${icon('tag')}Informar pedido SAP da remessa</button>` : ''}
            ${camp ? `<button class="btn btn-sm btn-plain" data-action="campSel" data-v="${camp.id}" data-to="remessas">${icon('back')}Voltar à remessa ${esc(camp.code || '')}</button>` : ''}</div>
        </section>
        <div class="label-preview">${labels.slice(0, 12).map((x) => labelHTML(x, L.size)).join('')}</div>
        ${labels.length > 12 ? `<p class="hint" style="text-align:center">Mostrando 12 de ${labels.length}. Todas saem na impressão.</p>` : ''}
        ${labels.length ? '' : `<section class="card">${empty('scissors', 'Nenhuma etiqueta', 'Escolha a origem dos dados e pelo menos um tipo de etiqueta.')}</section>`}`,
      mount(root) {
        const on = (id, k) => $(id, root)?.addEventListener('change', (e) => { L[k] = e.target.value; renderSoft(); });
        on('#lb-adm', 'adm'); on('#lb-team', 'team'); on('#lb-shift', 'shift'); on('#lb-sort', 'sort');
      },
    };
  },

  // ======== Catálogo de itens e contrato (gestor e comprador) ========
  catalogo() {
    const cat = S.data.catalog;
    const showArch = !!S.catArch;
    const list = (kind) => cat.items.filter((x) => x.kind === kind && (showArch || x.active !== false));
    const used = (id) => S.data.requests.filter((r) => (r.items || []).some((i) => itemKey(i) === id)).length;
    const row = (x) => `<tr data-action="editItem" data-id="${x.id}">
      <td class="num">${Object.keys(x.codes || {}).length ? `${Object.keys(x.codes).length} códigos<div class="small muted">um por tamanho</div>` : esc(x.code || '—')}</td>
      <td><div class="flex" style="gap:8px">${x.kind === 'uniform' ? `<span class="swatch" style="background:${esc(x.color || '#5B6472')}"></span>` : `<span class="cat-ic">${icon(x.type === 'bota' ? 'boot' : 'shoe')}</span>`}<b>${esc(x.label)}</b></div>${x.brand ? `<div class="small"><b>${esc(x.brand)}</b></div>` : ''}${x.teams?.length ? `<div class="small"><span class="pill pending_adm">Só ${esc(x.teams.map((id) => `time de ${S.data.users.find((u) => u.id === id)?.name || 'ADM removido'}`).join(', '))}</span></div>` : ''}${x.desc ? `<div class="small muted" style="white-space:normal;max-width:420px">${esc(x.desc)}</div>` : x.short && x.short !== x.label ? `<div class="small muted">${esc(x.short)}</div>` : ''}</td>
      <td>${esc(SIZE_KIND[x.size] || '—')}${x.special ? ' <span class="pill special">Especial</span>' : ''}</td>
      <td class="r"><b>${fmt.money(x.price)}</b></td>
      <td class="r">${used(x.id)}</td>
      <td>${x.active === false ? '<span class="pill cancelled">Arquivado</span>' : x.kind === 'uniform' && x.access === 'off' ? '<span class="pill neutral">Não liberado</span>' : x.kind === 'uniform' && x.access === 'coord' ? '<span class="pill pending_adm">Só coordenadores</span>' : '<span class="pill delivered">Liberado</span>'}</td></tr>`;
    const table = (kind, title) => `<div class="list-head">${title}</div><div class="table-wrap"><table class="data"><thead><tr><th>Código</th><th>Descrição</th><th>Tamanhos</th><th class="r">Preço unitário</th><th class="r">Pedidos</th><th>Situação</th></tr></thead><tbody>${list(kind).map(row).join('') || '<tr><td colspan="6" class="muted">Nenhum item.</td></tr>'}</tbody></table></div>`;
    const archived = cat.items.filter((x) => x.active === false).length;
    return {
      title: 'Catálogo e contrato',
      sub: 'Calçados e peças de uniforme que os colaboradores podem pedir, com código, descrição e preço. Só o gestor e o comprador alteram.',
      actions: `<button class="btn btn-sm" data-action="newItem" data-kind="uniform">${icon('shirt')}Nova peça</button><button class="btn btn-primary btn-sm" data-action="newItem" data-kind="footwear">${icon('plus')}Novo calçado</button>`,
      html: `${contractCard()}
        ${table('footwear', 'Calçados')}
        ${table('uniform', 'Uniformes')}
        ${archived ? `<label class="flex" style="gap:8px;cursor:pointer"><span class="switch"><input type="checkbox" id="cat-arch" ${showArch ? 'checked' : ''}><span></span></span><span class="small">Mostrar ${archived} item(ns) arquivado(s)</span></label>` : ''}
        <p class="hint">O preço fica gravado em cada pedido no momento da solicitação, então mudar o preço aqui não altera os gastos já registrados. Itens já usados em pedidos são arquivados em vez de excluídos, para o histórico continuar completo.</p>`,
      mount(root) { $('#cat-arch', root)?.addEventListener('change', (e) => { S.catArch = e.target.checked; renderSoft(); }); },
    };
  },

  // ======== Análises de consumo (gestor e comprador) ========
  analises() {
    const A = (S.an ||= { months: 12, set: null, kind: 'all' });
    const R = analytics(A);
    const qtyChart = barChart(R.months.map((m) => ({
      label: monthLabel(m.start), parts: [{ v: m.qtyFoot, name: 'calçados' }, { v: m.qtyUni, cls: 'alt', name: 'uniformes' }],
      tip: `<span class="muted">${new Date(m.start).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span><b>${fmt.n(m.qtyFoot + m.qtyUni)} itens</b><span class="muted">${fmt.n(m.qtyFoot)} calçados · ${fmt.n(m.qtyUni)} peças de uniforme</span>`,
    })), { aria: 'Itens entregues por mês' });
    const setIds = R.setIds;
    const spendChart = barChart(R.months.map((m) => ({
      label: monthLabel(m.start), parts: [{ v: setIds.reduce((a, id) => a + (m.spend[id] || 0), 0) }],
      tip: `<span class="muted">${new Date(m.start).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</span><b>${fmt.money(setIds.reduce((a, id) => a + (m.spend[id] || 0), 0))}</b><span class="muted">${setIds.length === R.itemIds.length ? 'todos os itens' : `${setIds.length} item(ns) selecionado(s)`}</span>`,
    })), { aria: 'Gasto mensal', fmtV: (v) => (v >= 1000 ? `${fmt.n1(v / 1000)} mil` : fmt.n(v)) });
    const setTotal = setIds.reduce((a, id) => a + (R.totals[id]?.spend || 0), 0);
    const catBlock = (cats, kind) => cats.length ? `<div class="stack" style="gap:6px">${cats.map((c, i) => `<details class="reason" ${i === 0 ? 'open' : ''}><summary><span class="grow"><b>${esc(c.label)}</b></span><span class="hb-t" style="max-width:140px"><i style="width:${(c.list.length / cats[0].list.length) * 100}%"></i></span><b class="num" style="min-width:28px;text-align:right">${c.list.length}</b></summary>
        <div class="reason-list">${c.list.slice(0, 8).map((r) => `<button class="reason-item" data-action="openRequest" data-id="${r.id}"><span class="ri-top"><b>${esc(r.userName)}</b><span class="muted">${esc(r.code)} · ${fmt.dateY(r.createdAt)}</span></span><span class="small">${esc(itemsLabel(r))}</span><span class="ri-q">“${esc((kind === 'decline' ? r.decisionNote : r.justification) || '')}”</span></button>`).join('')}${c.list.length > 8 ? `<span class="small muted" style="padding:4px 2px">e mais ${c.list.length - 8} pedido(s)</span>` : ''}</div></details>`).join('')}</div>` : empty('list', 'Sem dados no período', '');
    return {
      title: 'Análises de consumo',
      sub: `Saída de EPIs e uniformes, gastos e motivos, nos últimos ${A.months} meses. Quantidades e gastos contam pela data da retirada.`,
      actions: `<button class="btn btn-primary btn-sm" data-action="printAnalytics">${icon('printer')}Imprimir / PDF</button>`,
      html: `<div class="flex between" style="flex-wrap:wrap;gap:10px"><div class="segmented">${[[6, '6 meses'], [12, '12 meses'], [24, '24 meses']].map(([k, l]) => `<button data-action="anMonths" data-v="${k}" aria-pressed="${A.months === k}">${l}</button>`).join('')}</div></div>
        ${kpiRow([
          ['Gasto no período', fmt.money(R.spendTotal), `média ${fmt.money(R.spendTotal / A.months)} por mês`],
          ['Itens entregues', fmt.n(R.qtyTotal), `${fmt.n(R.qtyFootTotal)} calçados · ${fmt.n(R.qtyTotal - R.qtyFootTotal)} peças`],
          ['Maior saída', R.top[0] ? esc(R.top[0].short) : '—', R.top[0] ? `${fmt.n(R.top[0].qty)} unidades` : ''],
          ['Recusas', R.declined.length, `${R.requests.length ? fmt.pct(R.declined.length / R.requests.length) : '—'} dos pedidos`],
        ])}
        <div class="grid grid-2">
          <section class="card span-2"><div class="card-head"><h3>Quantidade entregue por mês</h3><div class="right legend"><span><i style="background:var(--brand-ink)"></i>calçados</span><span><i style="background:var(--tint)"></i>uniformes</span></div></div>${qtyChart.html}</section>
          <section class="card"><div class="card-head"><h3>Itens com maior saída</h3><span class="sub">unidades no período</span></div>${R.top.length ? `<div class="wide-hb">${hbars(R.top.slice(0, 10).map((x) => ({ label: x.short, v: x.qty })))}</div>` : empty('box', 'Sem saídas', '')}</section>
          <section class="card"><div class="card-head"><h3>Gasto por item</h3><span class="sub">no período</span></div>
            ${R.top.length ? `<div class="table-wrap" style="box-shadow:none;border:1px solid var(--sep)"><table class="data"><thead><tr><th>Item</th><th class="r">Qtd.</th><th class="r">Gasto</th><th class="r">%</th></tr></thead><tbody>${[...R.top].sort((a, b) => b.spend - a.spend).map((x) => `<tr style="cursor:default"><td>${esc(x.short)}</td><td class="r">${fmt.n(x.qty)}</td><td class="r">${fmt.money(x.spend)}</td><td class="r">${R.spendTotal ? fmt.pct(x.spend / R.spendTotal) : '—'}</td></tr>`).join('')}<tr style="cursor:default"><td><b>Total</b></td><td class="r"><b>${fmt.n(R.qtyTotal)}</b></td><td class="r"><b>${fmt.money(R.spendTotal)}</b></td><td></td></tr></tbody></table></div>` : empty('cart', 'Sem gastos', '')}
          </section>
          <section class="card span-2 stack">
            <div class="card-head"><h3>Gasto mensal por conjunto de itens</h3><span class="sub right">${fmt.money(setTotal)} no período</span></div>
            <div class="chip-row"><button class="chip" data-action="anSet" data-v="all" aria-pressed="${setIds.length === R.itemIds.length}">Todos</button><button class="chip" data-action="anSet" data-v="footwear">Só calçados</button><button class="chip" data-action="anSet" data-v="uniform">Só uniformes</button>
              ${R.itemIds.map((id) => `<button class="chip" data-action="anSet" data-v="${id}" aria-pressed="${setIds.length !== R.itemIds.length && setIds.includes(id)}">${esc(itemById(id)?.short || id)}</button>`).join('')}</div>
            ${spendChart.html}
            <div class="table-wrap" style="box-shadow:none;border:1px solid var(--sep)"><table class="data"><thead><tr><th>Mês</th>${setIds.map((id) => `<th class="r">${esc(itemById(id)?.short || id)}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>
              ${R.months.map((m) => `<tr style="cursor:default"><td>${new Date(m.start).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })}</td>${setIds.map((id) => `<td class="r">${m.spend[id] ? fmt.money(m.spend[id]) : '—'}</td>`).join('')}<td class="r"><b>${fmt.money(setIds.reduce((a, id) => a + (m.spend[id] || 0), 0))}</b></td></tr>`).join('')}
            </tbody></table></div>
          </section>
          <section class="card"><div class="card-head"><h3>Justificativas mais comuns</h3><span class="sub">${R.requests.length} pedidos</span></div><p class="hint" style="margin:0 0 8px">Agrupadas pelas palavras que o colaborador escreveu. Um pedido pode citar mais de um motivo. Toque para ver os pedidos.</p>${catBlock(R.reqCats, 'request')}</section>
          <section class="card"><div class="card-head"><h3>Motivos de recusa mais comuns</h3><span class="sub">${R.declined.length} recusas</span></div><p class="hint" style="margin:0 0 8px">Recusas do ADM e do comprador, agrupadas pelo motivo escrito.</p>${catBlock(R.decCats, 'decline')}</section>
        </div>`,
      mount(root) { bindChart(root, qtyChart); const c2 = $$('[data-chart]', root)[1]; if (c2) bindChart(c2.parentElement, spendChart); },
    };
  },

  equipe() {
    const reqs = requesters();
    const buyers = S.data.users.filter((u) => u.role === 'buyer');
    const mgrs = S.data.users.filter((u) => u.role === 'manager');
    const block = (a) => {
      const team = reqs.filter((u) => u.ownerId === a.id).sort((x, y) => x.name.localeCompare(y.name));
      const ids = new Set(team.map((u) => u.id));
      const mine = S.data.requests.filter((r) => ids.has(r.userId));
      const pend = mine.filter((r) => ['pending_adm', 'appeal'].includes(r.status)).length;
      const lateN = mine.filter((r) => ['pending_adm', 'appeal'].includes(r.status) && stageAge(r, settings())?.late).length;
      const due = team.filter((u) => { const e = elig(u.id); return !e.open && e.eligible; }).length;
      return `<section class="card" style="padding:0;overflow:hidden">
        <div class="flex between" style="padding:18px 20px;gap:14px;flex-wrap:wrap;border-bottom:1px solid var(--sep)">
          <div class="flex" style="gap:14px"><div class="avatar">${esc(initials(a.name))}</div><div><div style="font-weight:650;font-size:17px">${esc(a.name)}${a.active === false ? ' <span class="pill cancelled">Inativo</span>' : ''}</div><div class="small muted">ADM · matrícula ${esc(a.matricula)}${a.shift ? ` · ${esc(a.shift)}` : ''} · último acesso ${fmt.rel(a.lastLoginAt)}</div></div></div>
          <div class="chip-row" style="margin:0"><button class="btn btn-sm btn-tint" data-action="newUser" data-owner="${a.id}">${icon('plus')}Colaborador no time</button><button class="btn btn-sm" data-action="openUser" data-id="${a.id}">${icon('edit')}Gerir ADM</button></div>
        </div>
        <div class="grid grid-4" style="gap:0">
          <div class="kpi" style="padding:14px 20px"><span class="k-label">Colaboradores</span><span class="k-value" style="font-size:22px">${team.length}</span></div>
          <div class="kpi" style="padding:14px 20px"><span class="k-label">Aguardando o ADM</span><span class="k-value" style="font-size:22px">${pend}</span></div>
          <div class="kpi" style="padding:14px 20px"><span class="k-label">Fora do prazo</span><span class="k-value" style="font-size:22px;${lateN ? 'color:var(--bad)' : ''}">${lateN}</span></div>
          <div class="kpi" style="padding:14px 20px"><span class="k-label">Troca liberada</span><span class="k-value" style="font-size:22px">${due}</span></div>
        </div>
      </section>`;
    };
    const personRow = (u, sub) => `<button class="row" data-action="openUser" data-id="${u.id}"><div class="avatar">${esc(initials(u.name))}</div><div class="grow"><div class="t1">${esc(u.name)}${u.id === S.data.user.id ? ' <span class="muted small">(você)</span>' : ''}</div><div class="t2">${sub} · matrícula ${esc(u.matricula)} · último acesso ${fmt.rel(u.lastLoginAt)}</div></div>${icon('chevron', 'chev')}</button>`;
    return {
      title: 'ADMs e compradores',
      sub: 'Cada ADM vê e gere só os colaboradores que cadastrou. O comprador recebe todas as requisições. Você vê tudo.',
      actions: `<button class="btn btn-primary btn-sm" data-action="newRole" data-role="admin">${icon('plus')}Novo ADM</button>`,
      html: `${admins().length ? admins().map(block).join('') : `<section class="card">${empty('key', 'Nenhum ADM ainda', 'Crie um ADM para cada responsável de turno ou área.')}</section>`}
        <div class="list-head">Compradores · ${buyers.length}</div>
        <div class="list">${buyers.map((u) => personRow(u, 'Comprador')).join('')}<button class="row" data-action="newRole" data-role="buyer">${icon('plus', 'chev')}<div class="grow"><div class="t1">Novo comprador</div><div class="t2">Aprova ou recusa as requisições de todos os times</div></div></button></div>
        <div class="list-head">Gestores · ${mgrs.length}</div>
        <div class="list">${mgrs.map((u) => personRow(u, 'Gestor')).join('')}<button class="row" data-action="newRole" data-role="manager">${icon('plus', 'chev')}<div class="grow"><div class="t1">Novo gestor</div><div class="t2">Acesso total, igual ao seu</div></div></button></div>`,
    };
  },

  parametros() {
    const s = settings();
    const f = (id, label, hint = '', attrs = 'inputmode="numeric"') => `<div class="field"><label for="st-${id}">${label}</label><input class="input" id="st-${id}" name="${id}" value="${esc(s[id])}" ${attrs}>${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
    return {
      title: 'Parâmetros',
      sub: 'Regras usadas pelo sistema. As mudanças valem na hora para todos.',
      html: `<form id="st-form" class="grid grid-2">
        <section class="card stack">
          <div class="card-head"><h3>Calçados e uniformes</h3></div>
          ${f('footwearIntervalMonths', 'Intervalo entre trocas (meses)', 'Contado a partir da data de retirada do calçado anterior. Antes disso, o pedido entra como extraordinário.')}
          ${f('appealsAllowed', 'Recursos por pedido recusado', 'Quantas vezes o colaborador pode pedir nova análise.')}
          ${f('uniformShipmentDays', 'Intervalo entre remessas de uniforme (dias)', 'A contagem da próxima remessa aparece só para ADMs e gestores.')}
        </section>
        <section class="card stack">
          <div class="card-head"><h3>Pedidos</h3></div>
          <div class="grid grid-2" style="gap:12px">${f('maxPhotos', 'Fotos por pedido (máx.)')}${f('maxQtyPerPiece', 'Peças de uniforme por item')}${f('maxShirtsPerRequest', 'Camisetas por colaborador (máx.)')}${f('maxPantsPerRequest', 'Calças por colaborador (máx.)')}</div>
          ${f('plantName', 'Nome da unidade', '', '')}
        </section>
        <section class="card stack">
          <div class="card-head"><h3>Prazos das etapas (dias)</h3></div>
          <div class="grid grid-3" style="gap:12px">${f('slaAdmDays', 'ADM')}${f('slaBuyerDays', 'Comprador')}${f('slaSapDays', 'Pedido SAP')}</div>
          <p class="hint" style="margin:0">Pedidos parados por mais tempo aparecem como atrasados no painel e no workflow.</p>
        </section>
        <section class="card stack" style="align-content:start">
          <div class="card-head"><h3>Dados</h3></div>
          <button type="button" class="btn" data-action="backup">${icon('download')}Exportar backup (sem fotos)</button>
          <button type="button" class="btn" data-action="purgePhotos">${icon('image')}Apagar fotos antigas</button>
          <p class="hint" style="margin:0">As fotos ocupam a maior parte do espaço gratuito. Apagar as de pedidos encerrados há mais de 12 meses mantém o sistema leve; o pedido continua no histórico.</p>
        </section>
        ${isManager() ? `<section class="card stack" style="align-content:start">
          <div class="card-head"><h3>Reboot (fim dos testes)</h3></div>
          <p class="hint" style="margin:0">Zera pedidos e histórico de compra de cada colaborador, fotos, remessas e assinaturas, avisos, mudanças de tamanho, auditoria e o sequencial dos códigos. <b>Colaboradores, catálogo, calçados e parâmetros não são apagados.</b></p>
          <button type="button" class="btn btn-danger" data-action="reboot">${icon('refresh')}Reboot do sistema</button>
        </section>` : ''}
        <div class="span-2 flex" style="justify-content:flex-end"><button class="btn btn-primary">Salvar parâmetros</button></div>
      </form>`,
      mount(root) {
        $('#st-form', root).addEventListener('submit', async (e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.target).entries());
          for (const k of Object.keys(data)) if (k !== 'plantName') data[k] = Number(String(data[k]).replace(',', '.'));
          try { await act('saveSettings', data, 'Parâmetros salvos'); } catch {}
        });
      },
    };
  },

  auditoria() {
    const items = S.data.audit;
    return {
      title: 'Auditoria',
      sub: 'Registro de todas as ações sensíveis: pedidos, decisões, SAP, cadastros, senhas, tamanhos e parâmetros.',
      html: `<div class="list">${items.length ? items.map((a) => `<div class="row"><div class="grow"><div class="t1">${esc(a.action)}</div><div class="t2" style="white-space:normal">${esc(a.detail || '')}</div></div><div class="end"><span class="small">${esc(a.actorName)}</span><span class="small muted">${fmt.dt(a.at)}</span></div></div>`).join('') : empty('shield', 'Sem registros', '')}</div>`,
    };
  },
};

function repState() { return (S.report ||= { cols: { shoe: true, shirt: true, pants: true }, team: 'all', shift: 'all', sector: 'all', onlyMissing: false, group: 'adm' }); }
function kpiRow(items) {
  return `<div class="grid grid-4">${items.map(([label, value, foot, link]) => {
    const [route, tab] = (link || '').split('|');
    const attrs = link ? (tab ? `data-action="wfTab" data-v="${tab}"` : `data-go="${route}"`) : '';
    return `<${link ? 'button' : 'div'} class="card kpi" ${attrs} style="${link ? 'cursor:pointer;text-align:left;border:0;font:inherit;color:inherit' : ''}"><span class="k-label">${label}</span><span class="k-value">${value}</span><span class="k-foot">${foot}</span></${link ? 'button' : 'div'}>`;
  }).join('')}</div>`;
}
// grade modelo × tamanho (para compra)
function gradeCards(reqs, label, forecast = false) {
  const foot = {}; const uni = {};
  reqs.forEach((r) => (r.items || []).forEach((i) => {
    if (i.piece === 'footwear') { const m = i.model || 'nao_informado'; (foot[m] ||= {}); foot[m][i.size || 'sem nº'] = (foot[m][i.size || 'sem nº'] || 0) + (i.qty || 1); }
    else { const k = i.size || 'Único'; (uni[i.piece] ||= {}); uni[i.piece][k] = (uni[i.piece][k] || 0) + (i.qty || 1); }
  }));
  const sizes = [...new Set(Object.values(foot).flatMap((m) => Object.keys(m)))].sort((a, b) => Number(a) - Number(b));
  const models = Object.keys(foot);
  const footTable = models.length ? `<div class="table-wrap" style="box-shadow:none;border:1px solid var(--sep)"><table class="data"><thead><tr><th>Modelo</th>${sizes.map((s) => `<th class="r">${esc(s === SPECIAL ? 'Esp.' : s)}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>${models.map((m) => { const row = foot[m]; const tot = Object.values(row).reduce((a, b) => a + b, 0); return `<tr style="cursor:default"><td>${esc(footwearById(m)?.short || 'Não informado')}</td>${sizes.map((s) => `<td class="r">${row[s] || ''}</td>`).join('')}<td class="r"><b>${tot}</b></td></tr>`; }).join('')}</tbody></table></div>` : empty('shoe', 'Sem calçados', '');
  const uniRows = (p) => Object.entries(uni[p] || {}).map(([s, v]) => ({ label: s === SPECIAL ? 'Especial' : s, v }));
  return `<section class="card ${forecast ? '' : 'span-2'}"><div class="card-head"><h3>Grade de calçados</h3><span class="sub">${label}</span></div>${footTable}</section>
    ${forecast ? '' : (Object.keys(uni).length ? Object.keys(uni) : ['camiseta']).map((p) => `<section class="card"><div class="card-head"><h3>${esc(itemById(p)?.short || PIECES[p] || 'Peça')}</h3><span class="sub">${label}</span></div>${uni[p] ? hbars(uniRows(p)) : empty('shirt', 'Nenhuma', '')}</section>`).join('')}`;
}
function searchMount(sel) {
  return (root) => { let t; $(sel, root)?.addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { S.filters.q = e.target.value; renderSoft(); const x = $(sel); x.focus(); x.setSelectionRange(x.value.length, x.value.length); }, 250); }); };
}
function reportRows(R) {
  return requesters().filter((u) => u.active !== false)
    .filter((u) => !isManager() || R.team === 'all' || (R.team === 'direct' ? !admins().some((a) => a.id === u.ownerId) : u.ownerId === R.team))
    .filter((u) => R.shift === 'all' || u.shift === R.shift).filter((u) => R.sector === 'all' || u.sector === R.sector)
    .filter((u) => !R.onlyMissing || missingData(u).length)
    .sort((a, b) => a.name.localeCompare(b.name));
}
function groupRows(rows, by) {
  if (by === 'none') return [{ title: '', list: rows }];
  const key = (u) => (by === 'adm' ? (admins().find((a) => a.id === u.ownerId) ? `ADM · ${u.ownerName}` : 'Direto com o gestor') : by === 'team' ? (u.workTeam ? `Time ${u.workTeam}` : 'Sem time cadastrado') : (u.shift || 'Sem turno'));
  const m = new Map(); rows.forEach((u) => { const k = key(u); if (!m.has(k)) m.set(k, []); m.get(k).push(u); });
  return [...m.entries()].sort((a, b) => (a[0].startsWith('Sem') || a[0].startsWith('Direto')) - (b[0].startsWith('Sem') || b[0].startsWith('Direto')) || a[0].localeCompare(b[0])).map(([title, list]) => ({ title, list }));
}

// ---------- Formulário de pedido (colaborador e "pedido em nome") ----------
function newDraft(kind, u) {
  return { kind, model: u.footwearModel || null, specialMode: 'photo', specialPhoto: null, declaration: false, photos: [], qty: {}, justification: '' };
}
function requestFormHTML(u, d) {
  const s = settings();
  const e = elig(u.id);
  const sz = u.sizes || {};
  const photos = `<div class="field"><span class="label">Fotos do seu EPI atual <span style="color:var(--bad)">*</span></span>
    <div class="photo-grid" id="rf-photos">${d.photos.map((p, i) => `<div class="ph"><img src="${p}" alt="Foto ${i + 1}" data-zoomsrc="1"><button type="button" class="rm" data-rm="${i}" aria-label="Remover foto">${icon('x')}</button></div>`).join('')}
      ${d.photos.length < s.maxPhotos ? `<label class="photo-add">${icon('camera')}<span>Tirar ou escolher foto</span><input type="file" accept="image/*" id="rf-file" multiple></label>` : ''}</div>
    <span class="hint">Até ${s.maxPhotos} fotos. Elas vão para a análise do ADM e do comprador.</span></div>`;
  const just = `<div class="field"><label for="rf-just">Justificativa <span style="color:var(--bad)">*</span></label><textarea class="input" id="rf-just" maxlength="1200" rows="4">${esc(d.justification)}</textarea><div class="char-count" id="rf-cc">${d.justification.length}/1200</div></div>`;
  if (d.kind === 'footwear') {
    if (e.open) return `<div class="notice warn">${icon('alert')}<span>${eligibilityText(e)} Um novo pedido de calçado só depois de concluir este.</span></div><button class="btn" data-action="openRequest" data-id="${e.open.id}" style="justify-self:start">${icon('list')}Ver pedido ${esc(e.open.code)}</button>`;
    const model = footwearById(d.model);
    return `<div class="grid grid-2">
      <form class="card stack" id="rf" style="gap:18px">
        ${e.eligible ? `<div class="notice info">${icon('checkCircle')}<span>${eligibilityText(e)}</span></div>` : `<div class="notice warn">${icon('bolt')}<span>${eligibilityText(e)} Este pedido será <b>extraordinário</b>: precisa das fotos do EPI e passa pela aprovação do ADM e do comprador.</span></div>`}
        <div class="field"><span class="label">Modelo <span style="color:var(--bad)">*</span></span><div class="model-grid">${footwearFor(u).map((m) => { const off = sz.shoe && sz.shoe !== SPECIAL && !hasSize(m, sz.shoe); return `<button type="button" class="model" data-model="${m.id}" aria-pressed="${d.model === m.id && !off}" ${off ? 'disabled style="opacity:.45"' : ''}>${icon(m.type === 'bota' ? 'boot' : 'shoe')}${esc(m.label.replace(' (especial)', ''))}${off ? `<small>Não tem o nº ${esc(sz.shoe)}</small>` : m.special ? `<small style="color:var(--bad)">${icon('doc')} Especial: exige laudo médico</small>` : '<small>&nbsp;</small>'}</button>`; }).join('')}</div></div>
        <div class="field"><span class="label">Número</span><div class="flex between" style="padding:10px 14px;border-radius:var(--r-m);background:var(--surface-2)"><span><b style="font-size:20px">${esc(sizeLabel(sz.shoe, sz.shoeNote))}</b> <span class="muted small">do seu perfil</span></span><button type="button" class="btn btn-sm btn-plain" data-action="${u.id === S.data.user.id ? 'mySizes' : 'userSizes'}" data-id="${u.id}">Alterar</button></div></div>
        ${model?.special ? `<div class="field"><span class="label">Calçado especial: comprovação <span style="color:var(--bad)">*</span></span>
          <div class="segmented"><button type="button" data-sp="photo" aria-pressed="${d.specialMode === 'photo'}">Anexar botton ou laudo</button><button type="button" data-sp="declaration" aria-pressed="${d.specialMode === 'declaration'}">Não tenho o documento aqui</button></div>
          ${d.specialMode === 'photo' ? `<div class="photo-grid">${d.specialPhoto ? `<div class="ph"><img src="${d.specialPhoto}" alt="Botton ou laudo" data-zoomsrc="1"><button type="button" class="rm" data-rmsp="1" aria-label="Remover">${icon('x')}</button></div>` : `<label class="photo-add">${icon('doc')}<span>Foto do botton de calçado especial ou do laudo médico</span><input type="file" accept="image/*" id="rf-spfile"></label>`}</div>`
            : `<div class="declaration"><div><b>Declaração de laudo médico</b></div><div>${esc(DECLARATION_TEXT)}</div><label><input type="checkbox" id="rf-decl" ${d.declaration ? 'checked' : ''}> Li e declaro que as informações acima são verdadeiras.</label></div>`}</div>` : ''}
        ${photos}${just}
        <div class="error-text" id="rf-err" role="alert"></div>
        <button class="btn ${e.eligible ? 'btn-primary' : 'btn-danger-solid'} btn-block" style="min-height:50px" id="rf-send">${icon('send')}${e.eligible ? 'Enviar pedido' : 'Enviar pedido extraordinário'}</button>
      </form>
      ${sideSummary(u, d)}
    </div>`;
  }
  const max = s.maxQtyPerPiece;
  const piece = (it) => { const key = it.size === 'none' ? null : it.size; const p = it.id; const okSize = !key || sz[key]; return `<div class="qty-row"><div class="kind-ic uniform" style="color:${esc(it.color || 'var(--tint)')}">${icon(key === 'pants' ? 'pants' : 'shirt')}</div><div class="grow"><b>${esc(it.label)}</b><div class="small muted">${key ? `Tamanho ${esc(sizeLabel(sz[key], sz[`${key}Note`]))}${sz[key] ? '' : ' · cadastre no perfil'}` : 'Tamanho único'}</div></div>
    <div class="stepper"><button type="button" data-q="${p}" data-d="-1" aria-label="Menos">−</button><input id="rf-q-${p}" inputmode="numeric" value="${d.qty[p] || 0}" readonly><button type="button" data-q="${p}" data-d="1" aria-label="Mais" ${okSize ? '' : 'disabled'}>+</button></div></div>`; };
  return `<div class="grid grid-2">
    <form class="card stack" id="rf" style="gap:18px">
      <div class="notice warn">${icon('bolt')}<span>Pedidos de uniforme são sempre <b>extraordinários</b>: passam pela aprovação do ADM e do comprador.</span></div>
      <div class="field"><span class="label">Peças (até ${s.maxShirtsPerRequest} camiseta${s.maxShirtsPerRequest === 1 ? '' : 's'} e ${s.maxPantsPerRequest} calça${s.maxPantsPerRequest === 1 ? '' : 's'} por colaborador)</span>${uniformsFor(u).map(piece).join('') || '<p class="muted small" style="margin:0">Nenhuma peça de uniforme liberada para este cadastro.</p>'}
        <button type="button" class="btn btn-sm btn-plain" style="justify-self:start" data-action="${u.id === S.data.user.id ? 'mySizes' : 'userSizes'}" data-id="${u.id}">${icon('ruler')}Alterar tamanhos</button></div>
      ${photos}${just}
      <div class="error-text" id="rf-err" role="alert"></div>
      <button class="btn btn-danger-solid btn-block" style="min-height:50px" id="rf-send">${icon('send')}Enviar pedido extraordinário</button>
    </form>
    ${sideSummary(u, d)}
  </div>`;
}
function sideSummary(u, d) {
  return `<div class="stack" style="align-content:start">
    <section class="card"><div class="card-head"><h3>Como funciona</h3></div>
      <div class="timeline">${[['Você envia', 'Com fotos e a sua justificativa.'], ['ADM analisa', 'Registra a requisição com o código do produto.'], ['Comprador decide', 'Aprova ou recusa com o motivo.'], ['Pedido SAP', 'Você recebe o nº do pedido SAP.'], ['Retirada', d.kind === 'footwear' ? 'A data da retirada conta para a próxima troca.' : 'Você confirma quando retirar.']].map(([t, s2]) => `<div class="tl-item"><div class="tl-dot"></div><div><div class="tl-t">${t}</div><div class="tl-s">${s2}</div></div></div>`).join('')}</div>
      <p class="hint" style="margin:0">Se for recusado, você pode pedir recurso uma vez, explicando o motivo.</p></section>
    <section class="card"><div class="card-head"><h3>${esc(u.name)}</h3></div>${sizeTiles(u, { compact: true })}</section>
  </div>`;
}
function bindRequestForm(root, u, d, done) {
  const s = settings();
  const rerender = () => { const y = window.scrollY; const host = root.closest('.window-body') ? root : null; if (host) { host.innerHTML = requestFormHTML(u, d); bindRequestForm(host, u, d, done); } else renderSoft(); window.scrollTo(0, y); };
  const form = $('#rf', root); if (!form) return;
  const just = $('#rf-just', root);
  just?.addEventListener('input', () => { d.justification = just.value; $('#rf-cc', root).textContent = `${just.value.length}/1200`; });
  form.addEventListener('click', (e) => {
    const m = e.target.closest('[data-model]'); if (m) { d.model = m.dataset.model; rerender(); return; }
    const sp = e.target.closest('[data-sp]'); if (sp) { d.specialMode = sp.dataset.sp; rerender(); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { e.preventDefault(); d.photos.splice(Number(rm.dataset.rm), 1); rerender(); return; }
    if (e.target.closest('[data-rmsp]')) { e.preventDefault(); d.specialPhoto = null; rerender(); return; }
    const q = e.target.closest('[data-q]'); if (q) { const p = q.dataset.q; const kind = itemById(p)?.size; const cap = kind === 'shirt' ? s.maxShirtsPerRequest : kind === 'pants' ? s.maxPantsPerRequest : s.maxQtyPerPiece; const others = Object.entries(d.qty).filter(([k]) => k !== p && itemById(k)?.size === kind && (kind === 'shirt' || kind === 'pants')).reduce((a, [, v]) => a + (v || 0), 0); if (Number(q.dataset.d) > 0 && others + (d.qty[p] || 0) >= Math.min(cap, kind === 'shirt' || kind === 'pants' ? cap : s.maxQtyPerPiece)) { toast(kind === 'pants' ? `No máximo ${cap} calça${cap === 1 ? '' : 's'} por colaborador.` : `No máximo ${cap} camiseta${cap === 1 ? '' : 's'} por colaborador.`, 'err'); return; } d.qty[p] = Math.max(0, Math.min(s.maxQtyPerPiece, (d.qty[p] || 0) + Number(q.dataset.d))); $(`#rf-q-${p}`, root).value = d.qty[p]; }
  });
  $('#rf-decl', root)?.addEventListener('change', (e) => { d.declaration = e.target.checked; });
  $('#rf-file', root)?.addEventListener('change', async (e) => {
    const files = [...e.target.files].slice(0, s.maxPhotos - d.photos.length);
    for (const f of files) { try { d.photos.push(await compressImage(f)); } catch (err) { toast(err.message, 'err'); } }
    rerender();
  });
  $('#rf-spfile', root)?.addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { d.specialPhoto = await compressImage(f); } catch (err) { toast(err.message, 'err'); } rerender(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#rf-send', root); btn.disabled = true; $('#rf-err', root).textContent = '';
    const payload = { kind: d.kind, justification: d.justification, photos: d.photos, forUserId: u.id !== S.data.user.id ? u.id : undefined };
    if (d.kind === 'footwear') { payload.model = d.model; if (footwearById(d.model)?.special) payload.special = d.specialMode === 'photo' ? { mode: 'photo', photo: d.specialPhoto } : { mode: 'declaration', accepted: d.declaration }; }
    else payload.qty = { ...d.qty };
    try { const r = await S.api.call('createRequest', payload); await refresh(); toast('Pedido enviado'); done(r); }
    catch (err) { $('#rf-err', root).textContent = err.message; btn.disabled = false; if (err.status === 401) { await S.api.logout(); S.data = null; render(); } }
  });
}

// ---------- Ações ----------
const ACTIONS = {
  myFilter: (d) => { S.myFilter = d.v; renderSoft(); },
  period: (d) => { S.filters.period = d.v; renderSoft(); },
  wfTab: (d) => { S.wfTab = d.v; if (S.route !== 'workflow') go('workflow'); else renderSoft(); },
  draftKind: (d) => { S.draft = newDraft(d.v, S.data.user); renderSoft(); },
  startRequest: (d) => { S.draft = newDraft(d.kind, S.data.user); go('solicitar'); },
  repCol: (d) => { S.report.cols[d.v] = !S.report.cols[d.v]; renderSoft(); },
  theme: (d) => { lsSet('cu.theme', d.v); applyTheme(d.v); renderSoft(); },
  async markRead() { await act('readNotifications', {}, 'Avisos marcados como lidos').catch(() => {}); },
  async logout() { await S.api.logout(); S.data = null; S.photoCache.clear(); location.hash = ''; render(); },
  async resetDemo() {
    if (!(await confirmWindow({ title: 'Restaurar demonstração', message: 'Todos os dados de exemplo voltam ao estado inicial e você sai da conta.', confirmLabel: 'Restaurar', danger: true }))) return;
    await S.api.resetDemo(); S.data = null; S.photoCache.clear(); render(); toast('Demonstração restaurada');
  },
  async install() {
    if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; if (r.outcome === 'accepted') toast('App instalado'); installEvt = null; return; }
    openWindow({
      title: 'Instalar no celular',
      body: isIOS() ? `<ol class="stack" style="padding-left:18px;margin:0"><li>Abra este endereço no <b>Safari</b>.</li><li>Toque em ${icon('share', 'chev')} <b>Compartilhar</b>.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol>`
        : `<ol class="stack" style="padding-left:18px;margin:0"><li>Abra este endereço no <b>Chrome</b>.</li><li>Toque no menu <b>⋮</b>.</li><li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li></ol>`,
      foot: '<button class="btn btn-primary" data-close>Entendi</button>',
    });
  },
  mySizes() { sizesForm(S.data.user); },
  userSizes(d) { const u = S.data.users.find((x) => x.id === d.id); if (u) sizesForm(u); },

  openRequest(d) {
    const r = S.data.requests.find((x) => x.id === d.id);
    if (!r) { if (d.id) toast('Pedido não encontrado (pode ter sido excluído).', 'info'); return; }
    const me = S.data.user;
    const own = r.userId === me.id;
    const s = settings();
    const otherReqs = S.data.requests.filter((x) => x.userId === r.userId && x.id !== r.id);
    const lastFoot = otherReqs.filter((x) => x.kind === 'footwear' && x.status === 'delivered' && x.deliveredAt && x.deliveredAt < r.createdAt).sort((a, b) => b.deliveredAt - a.deliveredAt)[0];
    const yearCount = otherReqs.filter((x) => x.createdAt > Date.now() - 365 * DAY && x.source !== 'manual').length;
    const canAppeal = r.status === 'declined' && !r.appealClosed && (r.appealCount || 0) < s.appealsAllowed && (own || (isStaff() && canActOn(r)));
    let actionsHtml = '';
    if (isBuyer() && r.status === 'buyer') {
      actionsHtml = `<div class="card stack" style="background:var(--surface-2);box-shadow:none"><div class="card-head"><h3>Decisão do comprador</h3></div>
        <div class="field"><label for="bd-n">Justificativa / observação</label><textarea class="input" id="bd-n" rows="3" maxlength="600"></textarea><span class="hint">Obrigatória para recusar. O colaborador e o ADM vão ler.</span></div>
        <div class="error-text" id="act-e"></div><div class="flex" style="justify-content:flex-end"><button class="btn btn-danger" data-do="bdecline">${icon('xCircle')}Recusar</button><button class="btn btn-ok" data-do="bapprove">${icon('checkCircle')}Aprovar</button></div></div>`;
    } else if (isStaff() && canActOn(r)) {
      if (['pending_adm', 'appeal'].includes(r.status)) actionsHtml = `<div class="card stack" style="background:var(--surface-2);box-shadow:none"><div class="card-head"><h3>${r.status === 'appeal' ? 'Analisar recurso' : 'Análise do ADM'}</h3></div>
        <div class="field"><label>Código do produto (catálogo)</label><div class="input num" style="background:transparent">${esc(prodCode(r) || 'sem código no catálogo')}</div><span class="hint">Vai junto para o comprador e aparece no workflow do colaborador.</span></div>
        <div class="field"><label for="ad-s">Número do pedido SAP (10 caracteres)</label><input class="input num" id="ad-s" maxlength="10" value="${esc(r.sapOrder || '')}" autocomplete="off" autocapitalize="characters" style="font-family:var(--mono);letter-spacing:.08em"><span class="hint">Obrigatório para enviar ao comprador.</span></div>
        <div class="field"><label for="ad-n">Observação (obrigatória para recusar)</label><textarea class="input" id="ad-n" rows="2" maxlength="600"></textarea></div>
        <div class="error-text" id="act-e"></div><div class="flex" style="justify-content:flex-end"><button class="btn btn-danger" data-do="adecline">${icon('xCircle')}${r.status === 'appeal' ? 'Negar recurso' : 'Recusar'}</button><button class="btn btn-primary" data-do="aforward">${icon('send')}Enviar ao comprador</button></div></div>`;
      if (['approved', 'ordered', 'ready'].includes(r.status)) actionsHtml = `<div class="card stack" style="background:var(--surface-2);box-shadow:none"><div class="card-head"><h3>Devolutiva SAP</h3></div>
        <div class="field"><label for="sp-o">Número do pedido SAP (10 caracteres)</label><input class="input num" id="sp-o" maxlength="10" value="${esc(r.sapOrder || '')}" autocomplete="off" autocapitalize="characters" style="font-family:var(--mono);letter-spacing:.08em"></div>
        ${r.items.map((it, i) => `<div class="field"><label for="sp-i${i}">Código do item · ${esc(it.piece === 'footwear' ? footwearById(it.model)?.short : `${it.qty}× ${PIECES[it.piece]} ${sizeLabel(it.size)}`)} (10 dígitos)</label><input class="input num" id="sp-i${i}" inputmode="numeric" maxlength="10" value="${esc(it.sapItem || (/^\d{10}$/.test(it.itemCode || '') ? it.itemCode : ''))}" style="font-family:var(--mono);letter-spacing:.08em"></div>`).join('')}
        <div class="error-text" id="act-e"></div>
        <div class="flex" style="justify-content:flex-end;flex-wrap:wrap"><button class="btn btn-primary" data-do="sap">${icon('tag')}${r.sapOrder ? 'Corrigir números' : 'Enviar ao colaborador'}</button>
        ${r.status === 'ordered' ? `<button class="btn" data-do="ready">${icon('box')}Liberar retirada</button>` : ''}</div>
        ${['ordered', 'ready'].includes(r.status) ? `<div class="flex" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;border-top:1px solid var(--sep);padding-top:12px"><label class="small" for="dl-at">Data da retirada</label><input class="input" type="date" id="dl-at" value="${new Date().toISOString().slice(0, 10)}" max="${new Date().toISOString().slice(0, 10)}" style="width:auto"><button class="btn btn-ok" data-do="deliver">${icon('checkCircle')}Registrar retirada</button></div>` : ''}</div>`;
    }
    if (own && r.status === 'ready') actionsHtml += `<button class="btn btn-ok btn-block" data-do="pickup">${icon('checkCircle')}Confirmar que retirei</button>`;
    if (canAppeal) actionsHtml += `<div class="card stack" style="background:var(--surface-2);box-shadow:none"><div class="card-head"><h3>Solicitar recurso</h3></div><div class="field"><label for="ap-t">Por que o pedido deve ser reavaliado?</label><textarea class="input" id="ap-t" rows="3" maxlength="1000"></textarea><span class="hint">O ADM analisa e pode reenviar ao comprador. ${s.appealsAllowed === 1 ? 'Só é possível pedir recurso uma vez.' : ''}</span></div><div class="error-text" id="act-e"></div><button class="btn btn-primary" data-do="appeal" style="justify-self:end">${icon('undo')}Enviar recurso</button></div>`;
    const extraBtns = [];
    if (own && r.status === 'pending_adm') extraBtns.push(`<button class="btn btn-sm btn-danger" data-do="cancel">${icon('xCircle')}Cancelar pedido</button>`);
    if (!own && isStaff() && canActOn(r) && ['pending_adm', 'buyer', 'approved', 'appeal'].includes(r.status)) extraBtns.push(`<button class="btn btn-sm btn-danger" data-do="cancel">${icon('xCircle')}Cancelar</button>`);
    if (isStaff() && canActOn(r)) extraBtns.push(`<button class="btn btn-sm btn-danger" data-do="delete">${icon('trash')}Excluir registro</button>`);
    if (isStaff()) extraBtns.push(`<button class="btn btn-sm" data-do="person">${icon('person')}Ver colaborador</button>`);
    if (isStaff() || isBuyer()) extraBtns.push(`<button class="btn btn-sm" data-do="print">${icon('printer')}Imprimir / PDF</button>`);
    openWindow({
      title: r.code, wide: true,
      body: `
        <div class="flex" style="gap:14px;align-items:flex-start">${kindIcon(r)}<div style="flex:1;min-width:0"><h2 style="font-size:20px">${esc(itemsLabel(r))}</h2>
          <div class="muted small">${own ? '' : `${esc(r.userName)} · mat. ${esc(r.matricula)} · `}${esc(r.sector || '')}${r.shift ? ` · ${esc(r.shift)}` : ''}${!own && r.teamName ? ` · time de ${esc(r.teamName)}` : ''}</div>
          <div class="flex" style="margin-top:6px;gap:6px;flex-wrap:wrap">${pill(r.status)}${extraPill(r)}${specialPill(r)}${lateTag(r)}${r.source === 'manual' ? '<span class="pill neutral">Registro histórico</span>' : ''}</div></div></div>
        ${flowBar(r)}
        ${r.status === 'declined' ? `<div class="notice warn" style="background:var(--bad-soft)">${icon('xCircle')}<span><b>Recusado ${r.declinedBy === 'buyer' ? 'pelo comprador' : 'pelo ADM'}${r.decidedByName ? ` (${esc(r.decidedByName)})` : ''}.</b> ${esc(r.decisionNote || '')}</span></div>` : ''}
        ${r.status === 'appeal' ? `<div class="notice warn">${icon('undo')}<span><b>Recurso em análise.</b> ${esc(r.appealText || '')}</span></div>` : ''}
        ${r.sapOrder ? `<div class="sap-box"><div class="pair"><div><div class="lbl">Pedido SAP</div><div class="code">${esc(r.sapOrder)}</div></div><button class="btn btn-sm" data-copy="${esc(r.sapOrder)}">${icon('copy')}Copiar</button></div>
          ${!(isStaff() || isBuyer()) ? '' : r.items.map((it) => `<div class="pair"><div><div class="lbl">Código do item · ${esc(it.piece === 'footwear' ? 'calçado' : PIECES[it.piece].toLowerCase())}</div><div class="code">${esc(it.sapItem || '—')}</div></div>${it.sapItem ? `<button class="btn btn-sm" data-copy="${esc(it.sapItem)}">${icon('copy')}Copiar</button>` : ''}</div>`).join('')}</div>` : ''}
        ${!own && isStaff() && ['ordered', 'ready'].includes(r.status) ? `<div class="link-strip">${icon('scissors')}<span>Etiqueta${r.items.length > 1 ? 's' : ''} deste pedido com código do item e nº do pedido SAP${r.items.some((i) => i.piece === 'footwear') && r.items.some((i) => i.piece !== 'footwear') ? ' (calçado separado do uniforme)' : ''}.</span><button class="btn btn-sm btn-tint" data-action="printReqLabels" data-id="${r.id}">${icon('printer')}Imprimir</button></div>` : ''}
        <dl class="kv">
          <dt>Solicitado em</dt><dd>${fmt.dt(r.createdAt)}${r.requestedBy !== r.userId ? ` · por ${esc(r.requestedByName)}` : ''}</dd>
          ${r.items.map((it) => `<dt>${esc(it.piece === 'footwear' ? 'Calçado' : PIECES[it.piece])}</dt><dd>${it.piece === 'footwear' ? `${esc(it.label)} · nº ${esc(sizeLabel(it.size, it.sizeNote))}` : `${it.qty}× tamanho ${esc(sizeLabel(it.size, it.sizeNote))}`}${(isStaff() || isBuyer()) && (it.itemCode || it.brand || (it.piece === 'footwear' && footwearById(it.model)?.brand)) ? `<div class="small muted">${[it.brand || (it.piece === 'footwear' ? footwearById(it.model)?.brand : ''), it.itemCode ? `cód. ${it.itemCode}` : ''].filter(Boolean).map(esc).join(' · ')}</div>` : ''}</dd>`).join('')}
          ${isManager() || isBuyer() ? `<dt>Valor estimado</dt><dd>${fmt.money(r.items.reduce((a, it) => a + itemPrice(it) * (it.qty || 1), 0))} <span class="muted small">pelo preço do catálogo</span></dd>` : ''}
          <dt>Tipo</dt><dd>${r.extraordinary ? `Extraordinário${r.extraReason ? ` · ${esc(r.extraReason)}` : ''}` : 'Troca no prazo'}</dd>
          <dt>Código do produto</dt><dd>${esc(prodCode(r) || '—')}${r.admByName ? ` · ${esc(r.admByName)}` : ''}</dd>
          ${r.buyerAt ? `<dt>Comprador</dt><dd>${esc(r.buyerName)} · ${r.buyerDecision === 'approve' ? 'aprovou' : 'recusou'} em ${fmt.dt(r.buyerAt)}</dd>` : ''}
          ${r.deliveredAt ? `<dt>Retirada</dt><dd>${fmt.dateY(r.deliveredAt)}</dd>` : ''}
          ${!own && r.kind === 'footwear' ? `<dt>Troca anterior</dt><dd>${lastFoot ? `${fmt.dateY(lastFoot.deliveredAt)} (${Math.round((r.createdAt - lastFoot.deliveredAt) / (30.44 * DAY))} meses antes do pedido)` : 'sem registro'}</dd><dt>Pedidos em 12 meses</dt><dd>${yearCount}</dd>` : ''}
        </dl>
        ${r.justification ? `<div class="stack" style="gap:6px"><div class="list-head" style="padding:0">Justificativa do colaborador</div><div class="quote">${esc(r.justification)}</div></div>` : ''}
        ${r.admNote ? `<div class="stack" style="gap:6px"><div class="list-head" style="padding:0">Observação do ADM</div><div class="quote">${esc(r.admNote)}</div></div>` : ''}
        ${r.buyerNote && r.buyerDecision === 'approve' ? `<div class="stack" style="gap:6px"><div class="list-head" style="padding:0">Observação do comprador</div><div class="quote">${esc(r.buyerNote)}</div></div>` : ''}
        ${r.special?.mode === 'declaration' ? `<div class="declaration"><b>${icon('doc', 'chev')} Declaração de laudo médico · aceita em ${fmt.dt(r.special.at)}</b><div>${esc(r.special.text)}</div></div>` : ''}
        ${photoGridAsync(r.docPhotoIds, 'Botton ou laudo')}
        ${photoGridAsync(r.photoIds, 'Fotos do EPI')}
        ${r.photosPurgedAt ? `<p class="hint">Fotos apagadas em ${fmt.dateY(r.photosPurgedAt)} para liberar espaço.</p>` : ''}
        ${actionsHtml}
        <div><div class="list-head" style="padding:0 0 10px">Histórico do pedido</div><div class="timeline">${(r.history || []).map((h) => `<div class="tl-item done"><div class="tl-dot" ${h.kind === 'decline' ? 'style="border-color:var(--bad);background:var(--bad)"' : h.kind === 'approve' || h.kind === 'delivered' ? 'style="border-color:var(--ok);background:var(--ok)"' : ''}></div><div><div class="tl-t">${esc(h.action)}</div><div class="tl-s">${fmt.dt(h.at)} · ${esc(h.byName)}${h.role && h.role !== 'requester' ? ` (${esc(roleLabel(h.role))})` : ''}${h.note ? ` · ${esc(h.note)}` : ''}</div></div></div>`).join('')}</div></div>
        ${extraBtns.length ? `<div class="chip-row">${extraBtns.join('')}</div>` : ''}`,
      onMount(win, close) {
        hydratePhotos(win);
        const err = (m) => { const el = $('#act-e', win); if (el) el.textContent = m; else toast(m, 'err'); };
        const run = async (action, payload, msg, btn) => {
          if (btn) btn.disabled = true;
          try { await S.api.call(action, payload); await refresh(); toast(msg); close(); renderSoft(); }
          catch (e) { err(e.message); if (btn) btn.disabled = false; }
        };
        win.addEventListener('click', async (ev) => {
          const c = ev.target.closest('[data-copy]'); if (c) { copyText(c.dataset.copy); return; }
          const b = ev.target.closest('[data-do]'); if (!b) return;
          const a = b.dataset.do;
          if (a === 'bapprove') run('buyerDecide', { id: r.id, decision: 'approve', note: $('#bd-n', win).value }, 'Pedido aprovado', b);
          if (a === 'bdecline') run('buyerDecide', { id: r.id, decision: 'decline', note: $('#bd-n', win).value }, 'Pedido recusado', b);
          if (a === 'aforward') run('admReview', { id: r.id, decision: 'forward', sapOrder: $('#ad-s', win).value, note: $('#ad-n', win).value }, 'Enviado ao comprador', b);
          if (a === 'adecline') run('admReview', { id: r.id, decision: 'decline', note: $('#ad-n', win).value }, 'Pedido recusado', b);
          if (a === 'sap') run('setSap', { id: r.id, sapOrder: $('#sp-o', win).value, sapItems: r.items.map((_, i) => $(`#sp-i${i}`, win).value) }, 'Números SAP enviados ao colaborador', b);
          if (a === 'ready') run('markReady', { id: r.id }, 'Retirada liberada', b);
          if (a === 'deliver') { const v = $('#dl-at', win).value; const t = v ? new Date(`${v}T12:00:00`).getTime() : Date.now(); run('markDelivered', { id: r.id, at: Math.min(t, Date.now()) }, 'Retirada registrada', b); }
          if (a === 'pickup') run('markDelivered', { id: r.id }, 'Retirada confirmada', b);
          if (a === 'appeal') run('appeal', { id: r.id, text: $('#ap-t', win).value }, 'Recurso enviado', b);
          if (a === 'person') { close(); ACTIONS.openUser({ id: r.userId }); }
          if (a === 'print') printRequests([r], { title: '', photos: 'all' });
          if (a === 'cancel') {
            if (!(await confirmWindow({ title: 'Cancelar pedido', message: `Cancelar o pedido <b>${esc(r.code)}</b>? Esta ação não pode ser desfeita.`, confirmLabel: 'Cancelar pedido', danger: true }))) return;
            run('cancelRequest', { id: r.id }, 'Pedido cancelado');
          }
          if (a === 'delete') {
            close();
            passwordAction({ title: 'Excluir pedido', message: `Use para apagar pedidos de teste ou lançados por engano. O pedido <b>${esc(r.code)}</b> e as fotos dele saem do sistema; a exclusão fica na auditoria.`, confirmLabel: 'Excluir pedido', run: (password) => S.api.call('deleteRecord', { id: r.id, password }), done: 'Pedido excluído' });
          }
        });
      },
    });
  },

  openUser(d) {
    const u = S.data.users.find((x) => x.id === d.id); if (!u) { toast('Cadastro fora do seu time ou excluído.', 'info'); return; }
    const isReq = u.role === 'requester';
    const e = isReq ? elig(u.id) : null;
    const reqs = S.data.requests.filter((r) => r.userId === u.id);
    const changes = (S.data.sizeChanges || []).filter((c) => c.userId === u.id).slice(0, 6);
    const team = S.data.users.filter((x) => x.ownerId === u.id && x.role === 'requester');
    openWindow({
      title: u.name, wide: true,
      body: `
        <div class="flex" style="gap:18px"><div class="avatar lg">${esc(initials(u.name))}</div>
          <div style="flex:1;min-width:0"><h2 style="font-size:22px">${esc(u.name)}</h2><div class="muted">Matrícula ${esc(u.matricula)} · ${roleLabel(u.role)} · ${esc(u.sector || '—')}${u.shift ? ` · ${esc(u.shift)}` : ''}${u.workTeam ? ` · time ${esc(u.workTeam)}` : ''}${isReq && isManager() ? ` · ${esc(teamName(u))}` : ''}</div>
          <div class="flex" style="margin-top:6px">${u.active === false ? '<span class="pill cancelled">Inativo</span>' : '<span class="pill delivered">Ativo</span>'}${u.locked ? '<span class="pill declined">Bloqueado por tentativas</span>' : ''}${u.mustChangePassword ? '<span class="pill pending_adm">Senha provisória</span>' : ''}</div></div></div>
        ${isReq ? `<div class="grid grid-3" style="gap:10px">
          <div class="kpi"><span class="k-label">Última troca</span><span class="k-value" style="font-size:22px">${e.lastAt ? fmt.dateY(e.lastAt) : '—'}</span><span class="k-foot">${e.count} retirada${e.count === 1 ? '' : 's'} de calçado</span></div>
          <div class="kpi"><span class="k-label">Próxima troca</span><span class="k-value" style="font-size:22px">${e.open ? 'Em curso' : e.eligible ? 'Liberada' : fmt.dateY(e.nextAt)}</span><span class="k-foot">${e.open ? esc(e.open.code) : `a cada ${e.months} meses`}</span></div>
          <div class="kpi"><span class="k-label">Modelo</span><span class="k-value" style="font-size:18px">${esc(footwearById(u.footwearModel)?.short || '—')}</span><span class="k-foot">preferido</span></div></div>
          ${sizeTiles(u)}` : ''}
        <div class="list-head" style="padding:0">Ações</div>
        <div class="chip-row">
          <button class="btn btn-sm" data-u="edit">${icon('edit')}Editar</button>
          ${isReq ? `<button class="btn btn-sm" data-u="sizes">${icon('ruler')}Tamanhos e time</button><button class="btn btn-sm" data-u="req">${icon('plus')}Pedido em nome</button><button class="btn btn-sm" data-u="past">${icon('calendar')}Registrar retirada anterior</button>` : ''}
          <button class="btn btn-sm" data-u="reset">${icon('key')}Redefinir senha</button>
          <button class="btn btn-sm" data-u="setpw">${icon('key')}Definir senha</button>
          ${u.role === 'admin' && isManager() ? `<button class="btn btn-sm btn-tint" data-u="newmember">${icon('plus')}Colaborador no time</button>` : ''}
          ${u.id !== S.data.user.id ? `<button class="btn btn-sm" data-u="toggle">${u.active === false ? 'Reativar' : 'Desativar'}</button><button class="btn btn-sm btn-danger" data-u="delete">${icon('trash')}Excluir</button>` : ''}
        </div>
        ${changes.length ? `<div class="list-head" style="padding:0">Mudanças de tamanho</div><div class="list" style="box-shadow:none;border:1px solid var(--sep)">${changes.map((c) => `<div class="row"><div class="grow"><div class="t1" style="white-space:normal">${esc(c.diff.join(' · '))}</div><div class="t2">${fmt.dt(c.at)} · ${esc(c.byName)}</div></div></div>`).join('')}</div>` : ''}
        ${u.role === 'admin' && team.length ? `<div class="list-head" style="padding:0">Time (${team.length})</div><div class="list" style="box-shadow:none;border:1px solid var(--sep)">${team.map((x) => `<button class="row" data-u="goto" data-id="${x.id}"><div class="avatar">${esc(initials(x.name))}</div><div class="grow"><div class="t1">${esc(x.name)}</div><div class="t2">mat. ${esc(x.matricula)}${x.shift ? ` · ${esc(x.shift)}` : ''}</div></div>${icon('chevron', 'chev')}</button>`).join('')}</div>` : ''}
        ${reqs.length ? `<div class="list-head" style="padding:0">Pedidos (${reqs.length})</div><div class="list" style="box-shadow:none;border:1px solid var(--sep)">${reqs.slice(0, 10).map((r) => requestRow(r)).join('')}</div>` : ''}`,
      onMount(win, close) {
        win.addEventListener('click', async (ev) => {
          const b = ev.target.closest('[data-u]'); if (!b) return;
          const a = b.dataset.u;
          if (a === 'edit') { close(); userForm(u); }
          if (a === 'sizes') { close(); sizesForm(u); }
          if (a === 'req') { close(); requestOnBehalf(u); }
          if (a === 'past') { close(); pastPickupForm(u); }
          if (a === 'newmember') { close(); userForm(null, { ownerId: u.id }); }
          if (a === 'goto') { close(); ACTIONS.openUser({ id: b.dataset.id }); }
          if (a === 'reset') {
            if (!(await confirmWindow({ title: 'Redefinir senha', message: `Gerar uma senha provisória para ${esc(u.name)}? A senha atual para de funcionar.`, confirmLabel: 'Gerar senha' }))) return;
            try { const r = await act('resetPassword', { id: u.id }); close(); showTempPassword(u, r.tempPassword); } catch {}
          }
          if (a === 'setpw') { close(); setPasswordForm(u); }
          if (a === 'toggle') { try { await act('saveUser', { ...u, sizes: undefined, active: u.active === false }, u.active === false ? 'Cadastro reativado' : 'Cadastro desativado'); close(); } catch {} }
          if (a === 'delete') {
            close();
            passwordAction({
              title: `Excluir ${roleLabel(u.role)}`,
              message: `O acesso de <b>${esc(u.name)}</b> será removido e pedidos aguardando o ADM serão cancelados. O histórico de pedidos continua disponível.${u.role === 'admin' && team.length ? ` Os ${team.length} colaboradores do time passam para você.` : ''}`,
              confirmLabel: 'Excluir cadastro',
              run: (password) => S.api.call('deleteUser', { id: u.id, password }),
              done: 'Cadastro excluído',
            });
          }
        });
      },
    });
  },

  newUser(d) { userForm(null, { ownerId: d.owner }); },
  importUsers() { importUsersWindow(); },
  pickUser(d) { const p = (S.pick ||= new Set()); if (p.has(d.id)) p.delete(d.id); else p.add(d.id); renderSoft(); },
  pickAllUsers() {
    const p = (S.pick ||= new Set());
    const ids = [...document.querySelectorAll('#page td.pick')].map((x) => x.dataset.id);
    const all = ids.length && ids.every((id) => p.has(id));
    ids.forEach((id) => (all ? p.delete(id) : p.add(id))); renderSoft();
  },
  pickGroup(d) {
    const p = (S.pick ||= new Set());
    const q = (S.filters.uq || '').toLowerCase();
    const ids = requesters().filter((u) => (d.v === 'direct' ? !admins().some((a) => a.id === u.ownerId) : u.ownerId === d.v))
      .filter((u) => !q || `${u.name} ${u.matricula} ${u.sector} ${u.shift} ${u.workTeam || ''}`.toLowerCase().includes(q)).map((u) => u.id);
    const all = ids.every((id) => p.has(id));
    ids.forEach((id) => (all ? p.delete(id) : p.add(id))); renderSoft();
  },
  clearPick() { S.pick?.clear(); renderSoft(); },
  async transferUsers() {
    const ids = [...(S.pick || [])]; if (!ids.length) return;
    const to = $('#u-to')?.value || '';
    const dest = to ? admins().find((a) => a.id === to) : null;
    if (!(await confirmWindow({ title: 'Transferir colaboradores', message: `Passar <b>${ids.length} colaborador${ids.length === 1 ? '' : 'es'}</b> para ${dest ? `o time de <b>${esc(dest.name)}</b>` : '<b>direto com o gestor</b>'}? Os pedidos deles vão junto para o novo responsável.`, confirmLabel: 'Transferir' }))) return;
    try { const r = await act('transferUsers', { ids, ownerId: to || null }); S.pick.clear(); renderSoft(); toast(`${r.moved} colaborador${r.moved === 1 ? '' : 'es'} transferido${r.moved === 1 ? '' : 's'}${r.skipped ? ` · ${r.skipped} já estava${r.skipped === 1 ? '' : 'm'} nesse time` : ''}`); } catch {}
  },
  newRole(d) { userForm({ role: d.role, active: true }); },

  exportCsv() {
    const rows = S.histRows || S.data.requests;
    const head = ['codigo', 'data_hora', 'colaborador', 'matricula', 'setor', 'turno', 'time', 'tipo', 'itens', 'tamanhos', 'extraordinario', 'especial', 'justificativa', 'codigo_produto', 'situacao', 'comprador', 'decisao_comprador', 'motivo_recusa', 'recurso', 'pedido_sap', 'codigos_item', 'retirada'];
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [head.join(';'), ...rows.map((r) => [r.code, fmt.dt(r.createdAt), r.userName, r.matricula, r.sector, r.shift, r.teamName, r.kind === 'uniform' ? 'uniforme' : 'calçado', r.items.map((i) => (i.piece === 'footwear' ? i.label : `${i.qty}x ${PIECES[i.piece]}`)).join(' + '), r.items.map((i) => sizeLabel(i.size, i.sizeNote)).join(' + '), r.extraordinary ? 'sim' : 'não', r.special ? (r.special.mode === 'declaration' ? 'declaração' : 'botton/laudo') : '', r.justification, prodCode(r), STATUS[r.status], r.buyerName, r.buyerDecision === 'approve' ? 'aprovado' : r.buyerDecision === 'decline' ? 'recusado' : '', r.decisionNote, r.appealText, r.sapOrder, r.items.map((i) => i.sapItem || '').join(' + '), r.deliveredAt ? fmt.dateY(r.deliveredAt) : ''].map(q).join(';'))].join('\n');
    downloadOrCopy(`pedidos-epi-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + csv, 'text/csv');
  },
  sizesCsv() {
    const R = repState(); const rows = reportRows(R);
    const cols = Object.entries(R.cols).filter(([k, v]) => v && k !== 'missing').map(([k]) => k);
    const names = { shoe: 'calcado', shirt: 'camiseta', pants: 'calca' };
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [['nome', 'matricula', 'linha_setor', 'turno', 'time', 'administrador', ...cols.map((k) => names[k]), ...(R.cols.shoe ? ['modelo_calcado'] : []), 'dados_faltando'].join(';'),
      ...rows.map((u) => [u.name, u.matricula, u.sector, u.shift, u.workTeam, teamName(u), ...cols.map((k) => sizeLabel(u.sizes?.[k], u.sizes?.[`${k}Note`])), ...(R.cols.shoe ? [footwearById(u.footwearModel)?.label || ''] : []), missingData(u).join(', ')].map(q).join(';'))].join('\n');
    downloadOrCopy(`colaboradores-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + csv, 'text/csv');
  },
  printSizes() {
    const R = repState(); const rows = reportRows(R);
    const cols = Object.entries(R.cols).filter(([k, v]) => v && k !== 'missing').map(([k]) => k);
    const names = { shoe: 'Calçado', shirt: 'Camiseta', pants: 'Calça' };
    const order = { shoe: SHOE_SIZES, shirt: SHIRT_SIZES, pants: PANTS_SIZES };
    const scope = isAdmin() ? `Time de ${S.data.user.name}` : R.team === 'all' ? 'Todos os ADMs' : R.team === 'direct' ? 'Direto com o gestor' : `ADM ${S.data.users.find((x) => x.id === R.team)?.name || ''}`;
    const groupLabel = { adm: 'agrupado por ADM', team: 'agrupado por time', shift: 'agrupado por turno' }[R.group] || '';
    const ctx = [esc(scope), R.shift !== 'all' ? esc(R.shift) : '', R.sector !== 'all' ? esc(R.sector) : '', groupLabel, R.onlyMissing ? 'só quem tem dados faltando' : ''];
    const complete = rows.filter((u) => !missingData(u).length).length;
    const showAdm = !isAdmin() && R.group !== 'adm';
    const showMiss = R.cols.missing;
    let n = 0;
    const table = (list) => `<table class="dt"><colgroup><col style="width:9mm"><col><col style="width:${showMiss ? 30 : 36}mm">${showAdm ? '<col style="width:28mm">' : ''}${cols.map(() => '<col style="width:20mm">').join('')}${R.cols.shoe ? '<col style="width:24mm">' : ''}${showMiss ? '<col style="width:38mm">' : ''}</colgroup>
      <thead><tr><th class="c">#</th><th>Colaborador</th><th>Linha · turno · time</th>${showAdm ? '<th>ADM</th>' : ''}${cols.map((k) => `<th class="c">${names[k]}</th>`).join('')}${R.cols.shoe ? '<th>Modelo do calçado</th>' : ''}${showMiss ? '<th>Pendências no cadastro</th>' : ''}</tr></thead><tbody>
      ${list.map((u) => `<tr><td class="c muted-t">${++n}</td><td>${docPerson(u.name, u.matricula)}</td><td>${docPlace(u)}</td>${showAdm ? `<td>${esc(u.ownerName || 'Direto com o gestor')}</td>` : ''}${cols.map((k) => `<td class="c">${docSize(u.sizes?.[k], u.sizes?.[`${k}Note`])}</td>`).join('')}${R.cols.shoe ? `<td>${esc(footwearById(u.footwearModel)?.short || '—')}</td>` : ''}${showMiss ? `<td>${docMiss(missingData(u))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
    // resumo: uma faixa por peça, tamanhos lado a lado
    const sumBlock = (k) => {
      const c = {}; rows.forEach((u) => { const v = u.sizes?.[k] || '—'; c[v] = (c[v] || 0) + 1; });
      const keys = [...order[k], SPECIAL, '—'].filter((v) => c[v]);
      return `<div class="doc-block"><div class="blk-head"><b>${names[k]}</b><span>${rows.length - (c['—'] || 0)} de ${rows.length} com tamanho</span></div>
        <table class="dt size-strip"><thead><tr>${keys.map((v) => `<th class="c">${v === SPECIAL ? 'Especial' : v === '—' ? 'Sem' : esc(v)}</th>`).join('')}<th class="c">Total</th></tr></thead>
        <tbody><tr>${keys.map((v) => `<td class="c${v === '—' ? ' warn-t' : ''}">${c[v]}</td>`).join('')}<td class="c"><b>${rows.length}</b></td></tr></tbody></table></div>`;
    };
    const groups = groupRows(rows, R.group);
    const title = R.onlyMissing ? 'Colaboradores com dados faltando' : cols.length ? `Relação de tamanhos · ${cols.map((k) => names[k]).join(', ')}` : 'Relação de colaboradores';
    printDoc(`${docHead(title, ctx, [
      { l: 'Colaboradores', v: rows.length, e: 'nesta relação' },
      { l: 'Cadastro completo', v: complete, e: rows.length ? `${Math.round((complete / rows.length) * 100)}% do total` : '' },
      { l: 'Com dados faltando', v: rows.length - complete, e: 'tamanho, modelo, time, linha ou turno' },
      { l: 'Grupos', v: groups.length, e: groupLabel || 'lista única' },
    ])}
      ${rows.length ? '' : '<p class="doc-empty">Nenhum colaborador com esses filtros.</p>'}
      ${groups.map((g) => `${g.title ? `<h2>${esc(g.title)}<span>${g.list.length} colaborador${g.list.length === 1 ? '' : 'es'}</span></h2>` : ''}${table(g.list)}`).join('')}
      ${cols.length && rows.length ? `<h2>Resumo por tamanho</h2>${cols.map(sumBlock).join('')}` : ''}
      <div class="sign"><div>Responsável<br><b>${esc(S.data.user.name)}</b></div><div>Segurança do Trabalho</div></div>`, 'portrait');
  },
  repGroup: (d) => { S.report.group = d.v; renderSoft(); },
  repMissing: () => { S.report.onlyMissing = true; S.report.cols.missing = true; renderSoft(); },
  printPending() {
    openWindow({
      title: 'Imprimir pedidos pendentes',
      body: `<p class="muted small" style="margin:0">Na janela de impressão, escolha a impressora ou <b>Salvar como PDF</b>.</p>
        <div class="field"><span class="label">Quais pedidos</span><div class="segmented" id="pp-scope"><button type="button" data-v="all" aria-pressed="true">Todos os pendentes</button><button type="button" data-v="tab" aria-pressed="false">Só a etapa aberta</button></div></div>
        <label class="flex between" style="cursor:pointer"><span>Incluir a foto anexada pelo colaborador</span><span class="switch"><input type="checkbox" id="pp-ph" checked><span></span></span></label>`,
      foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="pp-go">${icon('printer')}Imprimir</button>`,
      onMount(win, close) {
        let scope = 'all';
        win.addEventListener('click', (e) => { const b = e.target.closest('#pp-scope [data-v]'); if (b) { scope = b.dataset.v; $$('#pp-scope [data-v]', win).forEach((x) => x.setAttribute('aria-pressed', x === b)); } });
        $('#pp-go', win).onclick = () => {
          const tabF = { adm: ['pending_adm', 'appeal'], buyer: ['buyer'], sap: ['approved'], pickup: ['ordered', 'ready'] }[S.wfTab];
          const rows = S.data.requests.filter((r) => (scope === 'tab' && tabF ? tabF.includes(r.status) : OPEN_STATUSES.includes(r.status))).sort((a, b) => a.createdAt - b.createdAt);
          const withPhotos = $('#pp-ph', win).checked;
          close(); printRequests(rows, { title: 'Pedidos pendentes', photos: withPhotos ? 'first' : 'none' });
        };
      },
    });
  },
  printHistory() { printRequests(S.histRows || [...S.data.requests].sort((a, b) => b.createdAt - a.createdAt), { title: 'Histórico de pedidos', photos: 'none' }); },
  docSizes: (d) => { const R = repState(); R.onlyMissing = false; R.cols = { shoe: true, shirt: true, pants: true, missing: false }; R.group = d.v || 'adm'; ACTIONS.printSizes(); },
  docMissing: () => { const R = repState(); R.onlyMissing = true; R.cols = { shoe: true, shirt: true, pants: true, missing: true }; R.group = 'adm'; ACTIONS.printSizes(); },
  printDecided() { printRequests(S.data.requests.filter((r) => r.buyerAt).sort((a, b) => b.buyerAt - a.buyerAt), { title: 'Pedidos decididos pelo comprador', photos: 'none' }); },
  shipment() { shipmentWindow(); },
  shipmentLog() { shipmentLogWindow(); },
  confirmData(d) { confirmDataWindow(d.id); },
  viewConfirmation(d) { viewConfirmation(d.id); },
  newCampaign() { campaignWindow(); },
  campSel: (d) => { S.campSel = d.v; if (d.to) { censusState().idx = null; go(d.to); } else renderSoft(); },
  campGroup: (d) => { S.campGroup = d.v; renderSoft(); },
  async deleteCampaign(d) {
    const c = (S.data.campaigns || []).find((x) => x.id === d.id); if (!c) return;
    const n = (S.data.confirmations || []).filter((x) => x.campaignId === c.id).length;
    if (!(await confirmWindow({ title: 'Apagar remessa', danger: true, confirmLabel: 'Apagar remessa', typeToConfirm: c.code || 'APAGAR',
      message: `Apagar <b>${esc(c.code || '')} · ${esc(c.title)}</b>? A remessa some das telas e dos documentos${n ? `, as <b>${n} assinatura${n === 1 ? '' : 's'}</b> dela ${n === 1 ? 'é removida' : 'são removidas'} e camiseta e calça dessas pessoas destravam` : ''}. Não dá para desfazer.` }))) return;
    try { const r = await act('deleteCampaign', { id: c.id }); S.campSel = null; renderSoft(); toast(`Remessa ${c.code || ''} apagada${r.removed ? ` · ${r.removed} assinatura(s) removida(s)` : ''}`); } catch {}
  },
  async deleteShipment(d) {
    const sh = (S.data.shipments || []).find((x) => x.id === d.id); if (!sh) return;
    if (!(await confirmWindow({ title: 'Apagar registro de entrega', danger: true, confirmLabel: 'Apagar registro',
      message: `Apagar o registro da entrega de <b>${fmt.dateY(sh.at)}</b> (${sh.delivered} pedido(s))? A contagem da próxima remessa passa a usar a entrega anterior. Os pedidos continuam como retirados.` }))) return;
    try { await act('deleteShipment', { id: sh.id }); closeAllWindows(); renderSoft(); toast('Registro de entrega apagado'); } catch {}
  },
  async remindCampaign(d) { const r = await act('remindCampaign', { id: d.id }).catch(() => null); if (r) toast(`Lembrete enviado para ${r.notified} pendente(s)`); },
  async closeCampaign(d) {
    const c = S.data.campaigns.find((x) => x.id === d.id); if (!c) return;
    if (await confirmWindow({ title: 'Encerrar campanha', message: `Encerrar “${esc(c.title)}”? A lista de assinaturas e o relatório da remessa fecham juntos: ninguém mais assina, as quantidades e os preços do relatório ficam congelados, e camiseta e calça deixam de ficar travadas.`, confirmLabel: 'Encerrar' })) await act('closeCampaign', { id: c.id }, 'Campanha encerrada').catch(() => {});
  },
  printSignatures(d) { printSignatures(d.id); },
  printConsolidated() { printDoc(consolidatedReportHTML(), 'portrait'); },
  printShipmentReport(d) { const h = shipmentReportHTML(d.id); if (h) printDoc(h, 'portrait'); },
  printShipmentDocs(d) { printShipmentDocs(d.id); },
  censusStart(d) { const C = censusState(); C.ids = censusPeople().map((u) => u.id); C.idx = Math.max(0, d.id ? C.ids.indexOf(d.id) : C.ids.findIndex((id) => !censusSigned(id))); if (C.idx < 0) C.idx = 0; if (d.camp !== undefined) C.campaignId = d.camp; go('recenseador'); renderSoft(); window.scrollTo(0, 0); },
  censusList() { censusState().idx = null; renderSoft(); },
  censusMove(d) { const C = censusState(); C.idx = Math.max(0, Math.min(C.ids.length, C.idx + Number(d.v))); renderSoft(); window.scrollTo(0, 0); },
  lblType: (d) => { const L = labelState(); L.types[d.v] = !L.types[d.v]; renderSoft(); },
  lblSource: (d) => { labelState().source = d.v; renderSoft(); },
  campOrder: (d) => campOrderWindow(d.id),
  lblCamp: (d) => { labelState().source = `campaign:${d.id}`; go('etiquetas'); },
  lblPickup: () => { labelState().source = 'pickup'; go('etiquetas'); },
  printReqLabels: (d) => printLabels({ only: d.id }),
  lblSize: (d) => { labelState().size = d.v; renderSoft(); },
  printLabels() { printLabels(); },
  editItem(d) { const it = S.data.catalog.items.find((x) => x.id === d.id); if (it) itemWindow(it); },
  newItem(d) { itemWindow(null, d.kind); },
  editContract() { contractWindow(); },
  anMonths: (d) => { S.an.months = Number(d.v); renderSoft(); },
  anSet: (d) => {
    const R = analytics(S.an); const all = R.itemIds;
    if (d.v === 'all') S.an.set = null;
    else if (d.v === 'footwear' || d.v === 'uniform') S.an.set = all.filter((id) => (R.totals[id]?.kind) === d.v);
    else { const cur = S.an.set && S.an.set.length !== all.length ? [...S.an.set] : []; const i = cur.indexOf(d.v); if (i >= 0) cur.splice(i, 1); else cur.push(d.v); S.an.set = cur.length ? cur : null; }
    renderSoft();
  },
  printAnalytics() { printAnalytics(); },
  printCosts() { printCosts(); },
  importPickups() { importWindow(); },
  async backup() {
    try { const r = await S.api.call('exportBackup'); downloadOrCopy(`epi-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(r.backup, null, 1), 'application/json'); } catch (e) { toast(e.message, 'err'); }
  },
  reboot() {
    if (!isManager()) return;
    passwordAction({ title: 'Reboot do sistema', message: 'Isto apaga <b>todos os pedidos, históricos de compra, fotos, remessas, assinaturas, avisos, mudanças de tamanho e a auditoria</b>, e o sequencial volta para 00001. <b>Colaboradores, catálogo, calçados e parâmetros continuam.</b> Não dá para desfazer.', confirmLabel: 'Fazer o reboot', run: async (password) => { await S.api.call('reboot', { password }); }, done: 'Reboot concluído. O sistema começa do zero.' });
  },
  purgePhotos() {
    passwordAction({ title: 'Apagar fotos antigas', message: 'As fotos de pedidos <b>retirados, recusados ou cancelados há mais de 12 meses</b> serão apagadas. Os pedidos continuam no histórico, sem as fotos.', confirmLabel: 'Apagar fotos', run: async (password) => { const r = await S.api.call('purgePhotos', { months: 12, password }); toast(`${r.photos} fotos apagadas`, 'info'); }, done: 'Limpeza concluída' });
  },
};

function downloadOrCopy(name, content, type) {
  try {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Arquivo baixado');
  } catch {
    openWindow({ title: name, wide: true, body: `<textarea class="input" style="min-height:300px;font-family:var(--mono);font-size:12px" readonly>${esc(content)}</textarea>` });
  }
}
function showTempPassword(u, pw) {
  openWindow({
    title: 'Senha provisória',
    body: `<p style="margin:0">Entregue esta senha para <b>${esc(u.name)}</b> pessoalmente. No primeiro login o sistema pede uma senha nova.</p><div class="secret">${esc(pw)}</div><dl class="kv"><dt>Matrícula</dt><dd>${esc(u.matricula)}</dd></dl>`,
    foot: `<button class="btn" id="tp-c">${icon('copy')}Copiar</button><button class="btn btn-primary" data-close>Pronto</button>`,
    onMount(win) { $('#tp-c', win).onclick = () => copyText(`Matrícula: ${u.matricula}\nSenha provisória: ${pw}`); },
  });
}
function setPasswordForm(u) {
  openWindow({
    title: `Definir senha · ${u.name}`,
    body: `<div class="field"><label for="sp-p">Nova senha</label><input class="input" id="sp-p" type="text" autocomplete="off"><span class="hint">Pelo menos 6 caracteres, com letras e números.</span></div>
      <label class="flex between" style="cursor:pointer"><span>Pedir troca no próximo acesso</span><span class="switch"><input type="checkbox" id="sp-r" checked><span></span></span></label><div class="error-text" id="sp-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="sp-ok">Salvar senha</button>`,
    onMount(win, close) {
      $('#sp-ok', win).onclick = async () => { try { await S.api.call('setPassword', { id: u.id, password: $('#sp-p', win).value, requireChange: $('#sp-r', win).checked }); await refresh(); toast('Senha alterada'); close(); renderSoft(); } catch (e) { $('#sp-e', win).textContent = e.message; } };
    },
  });
}
function passwordAction({ title, message, confirmLabel, run, done }) {
  openWindow({
    title,
    body: `<div class="notice warn">${icon('alert')}<span>${message}</span></div>
      <div class="field"><label for="pa-p">Sua senha de login</label><input class="input" id="pa-p" type="password" autocomplete="current-password" required><span class="hint">Para confirmar, digite a senha que você usa para entrar no app.</span></div>
      <div class="error-text" id="pa-e" role="alert"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-danger-solid" id="pa-ok">${icon('trash')}${esc(confirmLabel)}</button>`,
    onMount(win, close) {
      const inp = $('#pa-p', win); setTimeout(() => inp.focus(), 50);
      const goNow = async () => {
        const btn = $('#pa-ok', win);
        if (!inp.value) { $('#pa-e', win).textContent = 'Digite sua senha.'; return; }
        btn.disabled = true; $('#pa-e', win).textContent = '';
        try { await run(inp.value); await refresh(); close(); renderSoft(); toast(done); }
        catch (e) { $('#pa-e', win).textContent = e.message; btn.disabled = false; inp.select(); }
      };
      $('#pa-ok', win).onclick = goNow;
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') goNow(); });
    },
  });
}
const sizeSelect = (id, list, val, allowEmpty = true) => `<select class="input" id="${id}">${allowEmpty ? '<option value="">Escolher</option>' : ''}${list.map((v) => `<option value="${v}" ${val === v ? 'selected' : ''}>${v}</option>`).join('')}<option value="${SPECIAL}" ${val === SPECIAL ? 'selected' : ''}>Especial (descrever)</option></select>`;
function sizesFields(u, { footwear = true } = {}) {
  const sz = u.sizes || {};
  const row = (k, label, list, ic) => `<div class="field"><label for="sz-${k}">${icon(ic, 'chev')} ${label}</label>${sizeSelect(`sz-${k}`, list, sz[k])}<input class="input" id="sz-${k}Note" placeholder="Descreva a medida especial" value="${esc(sz[`${k}Note`] || '')}" style="${sz[k] === SPECIAL ? '' : 'display:none'};margin-top:6px" maxlength="80"></div>`;
  return `${footwear ? row('shoe', 'Calçado (número BR)', SHOE_SIZES, 'shoe') : ''}${row('shirt', 'Camiseta', SHIRT_SIZES, 'shirt')}${row('pants', 'Calça (número)', PANTS_SIZES, 'pants')}
    <div class="field"><label for="sz-team">${icon('people', 'chev')} Time</label><input class="input" id="sz-team" maxlength="60" value="${esc(u.workTeam || '')}" list="sz-teams"><datalist id="sz-teams">${[...new Set((S.data.users || []).map((x) => x.workTeam).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join('')}</datalist><span class="hint">O time de trabalho (ex.: Montagem A). Usado nos relatórios.</span></div>
    ${footwear ? `<div class="field"><label for="sz-model">Modelo de calçado que você usa</label><select class="input" id="sz-model"><option value="">Escolher</option>${footwearFor(u).map((m) => `<option value="${m.id}" ${u.footwearModel === m.id ? 'selected' : ''}>${esc(m.label)}${m.special ? ' (especial: exige laudo médico)' : ''}</option>`).join('')}</select></div>` : ''}`;
}
function bindSizes(win) {
  ['shoe', 'shirt', 'pants'].forEach((k) => $(`#sz-${k}`, win)?.addEventListener('change', (e) => { $(`#sz-${k}Note`, win).style.display = e.target.value === SPECIAL ? '' : 'none'; }));
}
const readSizes = (win) => ({ ...($('#sz-shoe', win) ? { shoe: $('#sz-shoe', win).value || null, shoeNote: $('#sz-shoeNote', win).value } : {}), shirt: $('#sz-shirt', win).value || null, shirtNote: $('#sz-shirtNote', win).value, pants: $('#sz-pants', win).value || null, pantsNote: $('#sz-pantsNote', win).value });
function sizesForm(u) {
  const self = u.id === S.data.user.id;
  openWindow({
    title: self ? 'Meus tamanhos e time' : `Tamanhos e time · ${u.name}`,
    body: `<p class="muted small" style="margin:0">Tamanhos padrão de mercado. Se nenhum servir, escolha <b>Especial</b> e descreva a medida. ${self ? 'A gestão recebe um aviso quando você altera.' : 'O ADM e o gestor recebem o registro da alteração.'}</p>${sizesFields(u)}<div class="error-text" id="sz-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="sz-ok">Salvar</button>`,
    onMount(win, close) {
      bindSizes(win);
      if (self && uniformLocked(u, S.data.campaigns)) {
        ['shirt', 'pants'].forEach((k) => { $(`#sz-${k}`, win).disabled = true; $(`#sz-${k}Note`, win).disabled = true; });
        $('#sz-shirt', win).closest('.field').insertAdjacentHTML('beforebegin', `<div class="notice info small">${icon('pen')}<span>Camiseta e calça estão travadas: você confirmou e assinou para a remessa em andamento. Para corrigir, fale com o seu ADM.</span></div>`);
      }
      $('#sz-ok', win).onclick = async () => {
        try {
          const r = await S.api.call('saveSizes', { userId: u.id, sizes: readSizes(win), footwearModel: $('#sz-model', win).value || null, workTeam: $('#sz-team', win).value });
          await refresh(); close(); renderSoft(); toast(r.changed ? 'Tamanhos salvos' : 'Nada mudou');
        } catch (e) { $('#sz-e', win).textContent = e.message; }
      };
    },
  });
}
function userForm(u, opts = {}) {
  const isNew = !u || !u.id;
  u = u || { role: 'requester', active: true };
  if (isNew && opts.ownerId) u.ownerId = opts.ownerId;
  const self = u.id === S.data.user.id;
  const roles = isManager() && !self ? [['requester', 'Colaborador'], ['admin', 'ADM'], ['buyer', 'Comprador'], ['manager', 'Gestor']] : [];
  const owners = isManager() ? [...S.data.users.filter((x) => x.role === 'manager').map((x) => [x.id, `Gestor · ${x.name} (direto)`]), ...admins().map((x) => [x.id, `ADM · ${x.name}`])] : [];
  const ownerVal = u.ownerId || S.data.user.id;
  const shiftOpts = ['', ...SHIFTS, ...(u.shift && !SHIFTS.includes(u.shift) ? [u.shift] : [])];
  const titleNew = { requester: 'Novo colaborador', admin: 'Novo ADM', manager: 'Novo gestor', buyer: 'Novo comprador' }[u.role] || 'Novo cadastro';
  openWindow({
    title: isNew ? titleNew : `Editar · ${u.name}`,
    body: `
      ${roles.length ? `<div class="segmented">${roles.map(([k, l]) => `<button type="button" data-r="${k}" aria-pressed="${u.role === k}">${l}</button>`).join('')}</div>` : ''}
      <div class="hint" id="uf-rh"></div>
      <div class="grid grid-2" style="gap:12px">
        <div class="field"><label for="uf-mat">Matrícula (login)</label><input class="input" id="uf-mat" value="${esc(u.matricula || '')}" autocapitalize="none" autocomplete="off"></div>
        <div class="field"><label for="uf-name">Nome completo</label><input class="input" id="uf-name" value="${esc(u.name || '')}" autocomplete="off"></div>
      </div>
      <div class="grid grid-2" style="gap:12px">
        <div class="field"><label for="uf-sec">Setor / área</label><input class="input" id="uf-sec" value="${esc(u.sector || '')}" list="uf-secs"><datalist id="uf-secs">${[...new Set(S.data.users.map((x) => x.sector).filter(Boolean))].map((x) => `<option value="${esc(x)}">`).join('')}</datalist></div>
        <div class="field"><label for="uf-shift">Turno</label><select class="input" id="uf-shift">${shiftOpts.map((t) => `<option value="${esc(t)}" ${u.shift === t ? 'selected' : ''}>${t ? esc(t) : 'Sem turno'}</option>`).join('')}</select></div>
      </div>
      ${owners.length ? `<div class="field" id="uf-ownf"><label for="uf-own">Responsável (time)</label><select class="input" id="uf-own">${owners.map(([id, l]) => `<option value="${id}" ${ownerVal === id ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><span class="hint">O ADM responsável vê e gere este colaborador. Você continua vendo todos.</span></div>` : ''}
      ${(() => `<div id="uf-unif" class="stack" style="gap:10px">
        <label class="flex between" style="cursor:pointer"><span>Coordenador(a): pode pedir as peças de coordenação (polo laranja)</span><span class="switch"><input type="checkbox" id="uf-coord" ${u.coordinator ? 'checked' : ''}><span></span></span></label></div>`)()}
      ${isNew ? `<div id="uf-szf"><div class="list-head" style="padding:6px 0 0">Tamanhos (opcional: o colaborador também pode preencher)</div>${sizesFields(u)}</div>` : ''}
      ${isAdmin() && isNew ? `<div class="notice info small">${icon('info')}<span>O colaborador entra no seu time. Só você e o gestor veem e gerem este cadastro.</span></div>` : ''}
      <div class="field"><label for="uf-pw">${isNew ? 'Senha' : 'Nova senha (opcional)'}</label><input class="input" id="uf-pw" type="text" autocomplete="off" placeholder="${isNew ? 'Deixe em branco para gerar uma provisória' : 'Deixe em branco para manter a atual'}"><span class="hint">Pelo menos 6 caracteres, com letras e números. Nenhum e-mail é necessário.</span></div>
      <label class="flex between" style="cursor:pointer"><span>Pedir troca de senha no primeiro acesso</span><span class="switch"><input type="checkbox" id="uf-rc" checked><span></span></span></label>
      <div class="error-text" id="uf-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="uf-ok">${isNew ? 'Cadastrar' : 'Salvar'}</button>`,
    onMount(win, close) {
      let r = u.role || 'requester';
      const hints = { requester: 'Colaborador: pede calçado e uniforme pelo app e mantém os próprios tamanhos.', admin: 'ADM: cadastra e gere só os colaboradores que adicionar; registra as requisições e envia ao comprador.', buyer: 'Comprador: recebe as requisições de todos os times e aprova ou recusa com justificativa.', manager: 'Gestor: acesso total, vê todos os times.' };
      const sync = () => {
        $('#uf-rh', win).textContent = isManager() ? hints[r] : '';
        const of = $('#uf-ownf', win); if (of) of.style.display = r === 'requester' ? '' : 'none';
        const sf = $('#uf-szf', win); if (sf) sf.style.display = r === 'requester' ? '' : 'none';
        const uf = $('#uf-unif', win); if (uf) uf.style.display = r === 'requester' ? '' : 'none';
      };
      sync();
      if ($('#uf-szf', win)) bindSizes(win);
      win.addEventListener('click', (ev) => { const b = ev.target.closest('[data-r]'); if (b) { r = b.dataset.r; $$('[data-r]', win).forEach((x) => x.setAttribute('aria-pressed', x === b)); sync(); } });
      $('#uf-ok', win).onclick = async () => {
        const btn = $('#uf-ok', win); btn.disabled = true;
        try {
          const pw = $('#uf-pw', win).value;
          const payload = { id: u.id, name: $('#uf-name', win).value, matricula: $('#uf-mat', win).value, sector: $('#uf-sec', win).value, shift: $('#uf-shift', win).value, role: r, active: u.active !== false, password: pw || undefined, requireChange: $('#uf-rc', win).checked };
          if (isManager() && r === 'requester' && $('#uf-own', win)) payload.ownerId = $('#uf-own', win).value;
          if (r === 'requester') { payload.coordinator = $('#uf-coord', win).checked; }
          if (isNew && r === 'requester') { payload.sizes = readSizes(win); payload.footwearModel = $('#sz-model', win).value || null; payload.workTeam = $('#sz-team', win).value; }
          const res = await S.api.call('saveUser', payload);
          await refresh(); close(); renderSoft();
          if (res.tempPassword) showTempPassword(res.user, res.tempPassword); else toast(isNew ? 'Cadastro criado com a senha definida' : 'Cadastro atualizado');
        } catch (e) { $('#uf-e', win).textContent = e.message; btn.disabled = false; }
      };
    },
  });
}
function requestOnBehalf(u) {
  const d = newDraft('footwear', u);
  const draw = (win, close) => {
    const body = $('.window-body', win);
    body.innerHTML = `<div class="segmented" style="justify-self:start"><button data-k="footwear" aria-pressed="${d.kind === 'footwear'}">Calçado</button><button data-k="uniform" aria-pressed="${d.kind === 'uniform'}">Uniforme</button></div><div id="ob-host">${requestFormHTML(u, d)}</div>`;
    $$('[data-k]', body).forEach((b) => b.onclick = () => { Object.assign(d, newDraft(b.dataset.k, u)); draw(win, close); });
    bindRequestForm($('#ob-host', body), u, d, () => { close(); renderSoft(); });
  };
  openWindow({ title: `Pedido para ${u.name}`, wide: true, body: '', onMount: draw });
}
function pastPickupForm(u) {
  openWindow({
    title: `Retirada anterior · ${u.name}`,
    body: `<p class="muted small" style="margin:0">Use na implantação: registra a última retirada feita antes do sistema. Ela define a data da próxima troca de calçado.</p>
      <div class="segmented"><button type="button" data-k="footwear" aria-pressed="true">Calçado</button><button type="button" data-k="uniform" aria-pressed="false">Uniforme</button></div>
      <div class="field" id="pp-mf"><label for="pp-m">Modelo</label><select class="input" id="pp-m">${FOOTWEAR.map((m) => `<option value="${m.id}" ${u.footwearModel === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="pp-d">Data da retirada</label><input class="input" type="date" id="pp-d" max="${new Date().toISOString().slice(0, 10)}"></div>
      <div class="field"><label for="pp-n">Observação (opcional)</label><input class="input" id="pp-n" maxlength="200"></div>
      <div class="hint" id="pp-h"></div><div class="error-text" id="pp-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="pp-ok">Registrar</button>`,
    onMount(win, close) {
      let kind = 'footwear';
      const hint = () => { const v = $('#pp-d', win).value; $('#pp-h', win).textContent = v && kind === 'footwear' ? `Próxima troca normal: ${new Date(addMonths(new Date(`${v}T12:00:00`).getTime(), settings().footwearIntervalMonths)).toLocaleDateString('pt-BR')}` : ''; };
      $('#pp-d', win).addEventListener('input', hint);
      win.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; $$('[data-k]', win).forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#pp-mf', win).style.display = kind === 'footwear' ? '' : 'none'; hint(); });
      $('#pp-ok', win).onclick = async () => {
        const v = $('#pp-d', win).value;
        if (!v) { $('#pp-e', win).textContent = 'Informe a data.'; return; }
        try { await act('recordPastPickup', { userId: u.id, kind, model: $('#pp-m', win).value, at: new Date(`${v}T12:00:00`).getTime(), note: $('#pp-n', win).value }, 'Retirada registrada'); close(); } catch (e) { $('#pp-e', win).textContent = e.message; }
      };
    },
  });
}

// ---------- Impressão (impressora ou "Salvar como PDF") ----------
// ---------- Peças comuns dos documentos impressos ----------
// Título, linha de contexto e caixas de números, no mesmo padrão do relatório consolidado da remessa
function docHead(title, ctx = [], kpis = []) {
  return `<h1>${title}</h1><div class="doc-sub">${ctx.filter(Boolean).join(' · ')}</div>${kpis.length ? `<div class="kpis" style="grid-template-columns:repeat(${kpis.length},1fr)">${kpis.map((k) => `<div class="${k.hl ? 'hl' : ''}"><span>${k.l}</span><b>${k.v}</b>${k.e ? `<em>${k.e}</em>` : ''}</div>`).join('')}</div>` : ''}`;
}
const docSize = (v, note) => (!v ? '<span class="muted-t">—</span>' : v === SPECIAL ? `<b>Especial</b>${note ? `<span class="sub-t">${esc(note)}</span>` : ''}` : `<b>${esc(v)}</b>`);
const docPerson = (name, mat) => `<b>${esc(name || '—')}</b><span class="sub-t mono">${esc(mat || '')}</span>`;
const docPlace = (u) => `${esc([u.sector, u.shift].filter(Boolean).join(' · ') || '—')}${u.workTeam ? `<span class="sub-t">Time ${esc(u.workTeam)}</span>` : ''}`;
const docMiss = (list) => (list.length ? list.map((x) => `<span class="tag-t bad">${esc(x)}</span>`).join('') : '<span class="tag-t ok">completo</span>');
const docStatus = (s) => `<span class="tag-t ${s === 'delivered' ? 'ok' : s === 'declined' || s === 'cancelled' ? 'bad' : ''}">${esc(STATUS[s] || s)}</span>`;
// código do pedido nas tabelas: bloco do item em destaque, rastreio e sequencial menores embaixo
const codeCell = (c) => { const i = String(c || '').indexOf('-'); return i < 0 ? esc(c || '—') : `<b>${esc(c.slice(0, i))}</b><span>${esc(c.slice(i))}</span>`; };
// nome do documento de um pedido (o código fica timbrado no rodapé, em cinza claro)
const docName = (r) => (r.extraordinary ? 'Pedido de compra extraordinário' : 'Pedido de compra');
function printDoc(html, orientation = 'portrait', stamp = '', { onePage = false } = {}) {
  const now = new Date().toLocaleString('pt-BR');
  // documento do pedido: uma folha A4, sem a linha de Segurança do Trabalho; "uso interno" no rodapé à esquerda e o código à direita
  if (onePage) {
    const letter1 = `<header class="doc-letter"><div class="dl-brand">${brandMark(30).replace(/url\(#bm-g\)/g, "#0B3A78")}<div><b>Electrolux Group</b></div></div><div class="dl-plant"><b>${esc(settings().plantName || '')}</b></div></header>`;
    const foot1 = `<footer class="doc-foot one"><span><b>Documento de uso interno</b><br>Emitido em ${now} por ${esc(S.data.user.name)} (${esc(ROLE_LABEL[S.data.user.role] || '')})</span>${stamp ? `<span class="doc-stamp">${esc(stamp)}</span>` : ''}</footer>`;
    const doc1 = `${letter1}${html}${foot1}`;
    $('#print-root').innerHTML = `<style>@media print { @page { size: A4 portrait; margin: 10mm 11mm 10mm; } .print-doc { padding: 0 !important; } }</style><div class="print-doc portrait one-page">${doc1}</div>`;
    const t1 = (html.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, '') || 'Documento';
    showDocument(t1, `<div class="ql-page"><div class="print-doc portrait one-page">${doc1}</div></div>`, 'A4 retrato · uma folha · pronto para imprimir ou salvar em PDF');
    return;
  }
  // papel timbrado: marca, sistema e unidade no topo; emissão e uso interno no fim
  const letter = `<header class="doc-letter"><div class="dl-brand">${brandMark(30).replace(/url\(#bm-g\)/g, "#0B3A78")}<div><b>Electrolux Group</b><span>Segurança do Trabalho · Calçados e Uniformes</span></div></div><div class="dl-plant"><b>${esc(settings().plantName || '')}</b><span>Documento de uso interno</span></div></header>`;
  const foot = `<footer class="doc-foot"><span>Emitido em ${now} por ${esc(S.data.user.name)} (${esc(ROLE_LABEL[S.data.user.role] || '')})</span><span>Calçados e Uniformes · Electrolux Group</span></footer>${stamp ? `<div class="doc-stamp">${esc(stamp)}</div>` : ''}`;
  const doc = `${letter}${html}${foot}`;
  $('#print-root').innerHTML = `<style>@media print { @page { size: A4 ${orientation}; margin: 11mm 11mm 12mm; } .print-doc { padding: 0 !important; } }</style><div class="print-doc ${orientation}">${doc}</div>`;
  const title = (html.match(/<h1>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, '') || 'Documento';
  showDocument(title, `<div class="ql-page ${orientation === 'landscape' ? 'land' : ''}"><div class="print-doc ${orientation}">${doc}</div></div>`, `A4 ${orientation === 'landscape' ? 'paisagem' : 'retrato'} · pronto para imprimir ou salvar em PDF`);
}
// Visualizador (estilo Quick Look): mostra o documento dentro do app; o botão abre a impressão do sistema
function showDocument(title, pagesHTML, info) {
  $('.ql')?.remove();
  const el = document.createElement('div');
  el.className = 'ql'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
  el.innerHTML = `<div class="ql-bar"><button class="btn btn-plain" data-ql="close">Fechar</button><div class="ql-title"><b>${esc(title)}</b><span>${esc(info || '')}</span></div><button class="btn btn-primary btn-sm" data-ql="print">${icon('printer')}<span class="long">Imprimir ou </span>PDF</button></div>
    <div class="ql-body"><p class="ql-hint">Confira o documento. Em “Imprimir”, escolha a impressora ou <b>Salvar como PDF</b>.</p><div class="ql-zoom">${pagesHTML}</div></div>`;
  document.body.appendChild(el);
  const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  const fit = () => { const body = $('.ql-body', el); const z = $('.ql-zoom', el); const w = body.clientWidth - 32; z.style.zoom = Math.min(1, w / z.offsetWidth * (parseFloat(z.style.zoom) || 1)); };
  requestAnimationFrame(fit); window.addEventListener('resize', fit);
  const close = () => { el.remove(); document.body.style.overflow = prevOverflow; window.removeEventListener('resize', fit); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ql]'); if (!b) return;
    if (b.dataset.ql === 'close') return close();
    const imgs = $$('#print-root img');
    Promise.all(imgs.map((i) => (i.complete ? 1 : new Promise((ok) => { i.onload = ok; i.onerror = ok; })))).then(() => { try { window.print(); } catch { toast('A impressão está bloqueada nesta janela. No app publicado ela abre normalmente.', 'info'); } });
  });
  $('[data-ql=print]', el).focus();
}
async function printRequests(rows, { title, photos = 'none' }) {
  if (!rows.length) { toast('Nenhum pedido para imprimir.', 'info'); return; }
  const single = rows.length === 1;
  const pics = new Map();
  if (photos !== 'none') {
    toast('Preparando as fotos…', 'info');
    for (const r of rows) {
      const ids = photos === 'all' ? [...(r.docPhotoIds || []), ...(r.photoIds || [])] : (r.photoIds || []).slice(0, 1);
      try { if (ids.length) pics.set(r.id, await getPhotos(ids)); } catch {}
    }
  }
  const counts = {}; rows.forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
  const admName = (r) => r.teamName || (S.data.users.find((x) => x.id === r.teamId)?.name) || '—';
  const workTeam = (r) => r.workTeam || S.data.users.find((x) => x.id === r.userId)?.workTeam || '—';
  const sap = (r) => (r.sapOrder ? `${esc(r.sapOrder)}<br><span style="font-size:7.5pt">item ${r.items.map((i) => esc(i.sapItem || '—')).join(', ')}</span>` : '—');
  const scope = isAdmin() ? `Time de ${S.data.user.name}` : isBuyer() ? 'Compras' : 'Todos os times';
  const items = (r) => r.items.map((i) => (i.piece === 'footwear' ? `${esc(i.label)} <b>nº ${esc(sizeLabel(i.size, i.sizeNote))}</b>` : `${i.qty}× ${PIECES[i.piece]} <b>${esc(sizeLabel(i.size, i.sizeNote))}</b>`)).join('<br>');
  if (single) {
    const r = rows[0];
    const kv = (pairs) => `<table class="dt kv"><tbody>${pairs.filter(Boolean).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
    printDoc(`${docHead(docName(r), [title ? esc(title) : '', `solicitado em ${fmt.dt(r.createdAt)}`, r.extraordinary ? 'extraordinário' : 'no prazo', docStatus(r.status)])}
      <div class="cols-2">
        <div><h2>Colaborador</h2>${kv([['Nome', `<b>${esc(r.userName)}</b>`], ['Matrícula', `<span class="mono">${esc(r.matricula)}</span>`], ['Linha · turno', esc([r.sector, r.shift].filter(Boolean).join(' · ') || '—')], ['Time', esc(workTeam(r))], ['Administrador', esc(admName(r))]])}</div>
        <div><h2>Pedido</h2>${kv([['Itens', items(r)], ['Código do produto', esc(prodCode(r) || '—')], ['Pedido SAP', sap(r)], ['Comprador', r.buyerAt ? `${esc(r.buyerName)} · ${r.buyerDecision === 'approve' ? 'aprovou' : 'recusou'} em ${fmt.dt(r.buyerAt)}${r.buyerNote ? `<span class="sub-t">${esc(r.buyerNote)}</span>` : ''}` : '—'], r.deliveredAt && ['Retirada', fmt.dt(r.deliveredAt)]])}</div>
      </div>
      <h2>Justificativa</h2><p class="doc-text">${esc(r.justification || '—')}</p>
      ${r.special ? `<h2>Calçado especial</h2><p class="doc-text">${r.special.mode === 'declaration' ? `Declaração aceita em ${fmt.dt(r.special.at)}: ${esc(r.special.text)}` : 'Foto do botton ou laudo médico anexada.'}</p>` : ''}
      ${r.decisionNote && r.status === 'declined' ? `<h2>Motivo da recusa</h2><p class="doc-text">${esc(r.decisionNote)}</p>` : ''}
      ${(pics.get(r.id) || []).length ? `<h2>Imagens anexadas</h2><div class="doc-pics">${pics.get(r.id).map((p) => `<img src="${p.data}" alt="">`).join('')}</div>` : ''}
      <h2>Histórico</h2><table class="dt"><colgroup><col style="width:30mm"><col style="width:52mm"><col style="width:40mm"><col></colgroup><thead><tr><th>Data</th><th>O que aconteceu</th><th>Por</th><th>Observação</th></tr></thead><tbody>${(r.history || []).map((h) => `<tr><td>${fmt.dt(h.at)}</td><td>${esc(h.action)}</td><td>${esc(h.byName)}</td><td>${esc(h.note || '')}</td></tr>`).join('')}</tbody></table>
      <div class="sign"><div>Colaborador<br><b>${esc(r.userName)}</b></div><div>Administrador<br><b>${esc(admName(r))}</b></div></div>`, 'portrait', r.code, { onePage: true });
    return;
  }
  const withPics = photos !== 'none';
  const foot = rows.filter((r) => r.kind !== 'uniform').length;
  const extra = rows.filter((r) => r.extraordinary).length;
  const order = Object.keys(STATUS);
  printDoc(`${docHead(esc(title), [esc(scope), `${fmt.dateY(Math.min(...rows.map((r) => r.createdAt)))} a ${fmt.dateY(Math.max(...rows.map((r) => r.createdAt)))}`], [
      { l: 'Pedidos', v: rows.length, e: 'nesta relação', hl: true },
      { l: 'Calçados', v: foot, e: `${rows.length - foot} de uniforme` },
      { l: 'Extraordinários', v: extra, e: 'fora do prazo de troca' },
      { l: 'Com pedido SAP', v: rows.filter((r) => r.sapOrder).length, e: 'número já informado' },
    ])}
    <div class="st-row">${Object.entries(counts).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([k, v]) => `<span><b>${v}</b>${esc(STATUS[k])}</span>`).join('')}</div>
    <table class="dt"><colgroup><col style="width:9mm">${withPics ? '<col style="width:22mm">' : ''}<col style="width:30mm"><col style="width:42mm"><col style="width:44mm"><col><col style="width:36mm"><col style="width:32mm"></colgroup>
    <thead><tr><th class="c">#</th>${withPics ? '<th>Foto</th>' : ''}<th>Pedido</th><th>Colaborador</th><th>Linha · turno · ADM</th><th>Itens e tamanhos</th><th>Cód. produto · SAP</th><th>Situação</th></tr></thead><tbody>
    ${rows.map((r, i) => { const p = (pics.get(r.id) || [])[0]; return `<tr><td class="c muted-t">${i + 1}</td>${withPics ? `<td>${p ? `<img class="thumb" src="${p.data}" alt="">` : '<span class="muted-t">sem foto</span>'}</td>` : ''}<td><b class="mono">${esc(r.code)}</b><span class="sub-t">${fmt.dt(r.createdAt)}</span>${r.extraordinary ? '<span class="tag-t warn">extraordinário</span>' : ''}</td><td>${docPerson(r.userName, r.matricula)}</td><td>${esc([r.sector, r.shift].filter(Boolean).join(' · ') || '—')}<span class="sub-t">${workTeam(r) !== '—' ? `Time ${esc(workTeam(r))} · ` : ''}${esc(admName(r))}</span></td><td>${items(r)}</td><td>${prodCode(r) ? `<span class="mono">${esc(prodCode(r))}</span>` : '<span class="muted-t">sem código</span>'}<span class="sub-t">${r.sapOrder ? `SAP ${esc(r.sapOrder)}` : 'sem pedido SAP'}</span></td><td>${docStatus(r.status)}</td></tr>`; }).join('')}
    </tbody></table>`, 'landscape');
}

// ---------- Remessa de uniformes (contagem só para a gestão) ----------
function shipmentCard(ship, compact = false) {
  const pend = S.data.requests.filter((r) => r.kind === 'uniform' && ['ordered', 'ready'].includes(r.status)).length;
  const big = ship.nextAt ? (ship.daysLeft >= 0 ? `${ship.daysLeft}<small>dias</small>` : `<span style="color:var(--bad)">${-ship.daysLeft}<small>dias de atraso</small></span>`) : '—';
  return `<section class="card ${compact ? '' : ''}">
    <div class="card-head"><h3>Remessa de uniformes</h3><span class="sub">visível só para a gestão</span></div>
    <div class="grid grid-3" style="gap:10px">
      <div class="kpi"><span class="k-label">Próxima remessa</span><span class="k-value" style="font-size:26px">${big}</span><span class="k-foot">${ship.nextAt ? fmt.dateY(ship.nextAt) : 'registre a primeira'}</span></div>
      <div class="kpi"><span class="k-label">Última entrega</span><span class="k-value" style="font-size:22px">${ship.last ? fmt.date(ship.last.at) : '—'}</span><span class="k-foot">${ship.last ? `${ship.last.delivered} pedido(s)` : ''}</span></div>
      <div class="kpi"><span class="k-label">Aguardando remessa</span><span class="k-value" style="font-size:22px">${pend}</span><span class="k-foot">pedidos de uniforme</span></div>
    </div>
    <p class="hint" style="margin:10px 0">Intervalo entre remessas: ${ship.days} dias (ajuste em Parâmetros).</p>
    <div class="flex" style="flex-wrap:wrap"><button class="btn btn-tint btn-sm" data-action="shipment">${icon('box')}Registrar entrega da remessa</button><button class="btn btn-sm" data-action="newCampaign">${icon('send')}Avisar colaboradores</button>${ship.list.length ? `<button class="btn btn-sm btn-plain" data-action="shipmentLog">${icon('list')}Entregas registradas (${ship.list.length})</button>` : ''}</div>
  </section>`;
}
function shipmentLogWindow() {
  const ship = shipmentInfo(S.data.shipments, settings());
  openWindow({
    title: 'Entregas registradas',
    body: ship.list.length ? `<p class="muted small" style="margin:0">Cada registro marca a chegada de uma remessa e reinicia a contagem da próxima. Apague um registro feito por engano; os pedidos continuam como retirados.</p><div class="list" style="box-shadow:none;border:1px solid var(--sep)">${ship.list.map((x, i) => `<div class="row"><div class="grow"><div class="t1">${fmt.dateY(x.at)} · ${x.delivered} pedido(s)${i === 0 ? ' <span class="pill neutral">última</span>' : ''}</div><div class="t2">registrado por ${esc(x.byName)}${x.note ? ` · ${esc(x.note)}` : ''}</div></div>${isManager() ? `<button class="btn btn-sm btn-plain danger-t" data-action="deleteShipment" data-id="${x.id}">${icon('trash')}Apagar</button>` : ''}</div>`).join('')}</div>` : '<p class="muted">Nenhuma entrega registrada.</p>',
    foot: '<button class="btn btn-primary" data-close>Fechar</button>',
  });
}
function shipmentWindow() {
  const list = S.data.requests.filter((r) => r.kind === 'uniform' && ['ordered', 'ready'].includes(r.status) && canActOn(r)).sort((a, b) => a.userName.localeCompare(b.userName));
  const ship = shipmentInfo(S.data.shipments, settings());
  const today = new Date().toISOString().slice(0, 10);
  openWindow({
    title: 'Entrega da remessa de uniformes', wide: true,
    body: `<p class="muted small" style="margin:0">Os uniformes chegam em remessa e são entregues a todos no mesmo dia. Informe a data: os pedidos marcados viram <b>retirados</b> e a contagem da próxima remessa recomeça (${ship.days} dias).</p>
      <div class="grid grid-2" style="gap:12px"><div class="field"><label for="sh-d">Data da entrega</label><input class="input" type="date" id="sh-d" value="${today}" max="${today}"></div>
      <div class="field"><label for="sh-n">Observação (opcional)</label><input class="input" id="sh-n" maxlength="200"></div></div>
      <div class="list-head" style="padding:0">Pedidos entregues nesta remessa (${list.length})</div>
      ${list.length ? `<div class="list" style="box-shadow:none;border:1px solid var(--sep)">${list.map((r) => `<label class="row" style="cursor:pointer"><input type="checkbox" data-sh="${r.id}" checked style="width:20px;height:20px;accent-color:var(--tint)"><div class="grow"><div class="t1">${esc(r.userName)}</div><div class="t2">${esc(r.code)} · ${esc(itemsLabel(r))}${r.sapOrder ? ` · SAP ${esc(r.sapOrder)}` : ''}</div></div>${pill(r.status)}</label>`).join('')}</div>` : '<p class="muted small">Nenhum pedido de uniforme com pedido SAP emitido. A remessa fica registrada mesmo assim.</p>'}
      ${ship.list.length ? `<div class="list-head" style="padding:0">Entregas registradas</div><div class="list" style="box-shadow:none;border:1px solid var(--sep)">${ship.list.slice(0, 8).map((x) => `<div class="row"><div class="grow"><div class="t1">${fmt.dateY(x.at)} · ${x.delivered} pedido(s)</div><div class="t2">${esc(x.byName)}${x.note ? ` · ${esc(x.note)}` : ''}</div></div>${isManager() ? `<button class="btn btn-sm btn-plain danger-t" data-action="deleteShipment" data-id="${x.id}">${icon('trash')}Apagar</button>` : ''}</div>`).join('')}</div>` : ''}
      <div class="error-text" id="sh-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="sh-ok">${icon('checkCircle')}Registrar remessa</button>`,
    onMount(win, close) {
      $('#sh-ok', win).onclick = async () => {
        const v = $('#sh-d', win).value; if (!v) { $('#sh-e', win).textContent = 'Informe a data.'; return; }
        const ids = $$('[data-sh]', win).filter((x) => x.checked).map((x) => x.dataset.sh);
        try { const r = await act('registerShipment', { at: Math.min(new Date(`${v}T12:00:00`).getTime(), Date.now()), note: $('#sh-n', win).value, requestIds: ids }); close(); toast(`Remessa registrada · ${r.delivered} pedido(s) entregues`); } catch (e) { $('#sh-e', win).textContent = e.message; }
      };
    },
  });
}

// ---------- Cadastro de colaboradores em lote (gestor) ----------
function parsePeople(text) {
  const lines = String(text || '').replace(/^﻿/, '').replace(/\r/g, '').split('\n').map((l, i) => ({ l: l.trim(), i: i + 1 })).filter((x) => x.l);
  if (!lines.length) return [];
  const sep = lines[0].l.includes(';') ? ';' : lines[0].l.includes('\t') ? '\t' : ',';
  const cells = (l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
  const start = /nome|matr/i.test(lines[0].l) ? 1 : 0;
  const size = (v, list) => { const x = String(v || '').trim().toUpperCase(); if (!x || /^N[ÃA]O/.test(x)) return null; if (x === 'ESP' || x.startsWith('ESPEC')) return SPECIAL; if (x === 'EXG') return 'EG'; return list.includes(x) ? x : undefined; };
  return lines.slice(start).map(({ l, i }) => {
    const c = cells(l);
    const r = { line: i, name: c[0] || '', matricula: String(c[1] || '').replace(/\D/g, '') || String(c[1] || '').trim(), shirt: size(c[2], SHIRT_SIZES), pants: size(c[3], PANTS_SIZES), role: /adm/i.test(c[4] || '') ? 'admin' : 'requester', password: c[5] || '' };
    if (!r.password) r.password = initialsPassword(r.matricula, r.name);
    r.problem = r.name.length < 3 ? 'nome vazio' : !/^[A-Za-z0-9._-]{3,20}$/.test(r.matricula) ? 'matrícula inválida' : r.shirt === undefined ? `camiseta "${c[2]}" não existe no app` : r.pants === undefined ? `calça "${c[3]}" não existe no app` : '';
    return r;
  });
}
function importUsersWindow() {
  openWindow({
    title: 'Importar colaboradores', wide: true,
    body: `<p class="muted small" style="margin:0">Cria o login de cada pessoa de uma vez. Quem já tem cadastro (mesma matrícula) é pulado, então pode importar o mesmo arquivo de novo sem duplicar. Todos entram <b>direto com o gestor</b>; depois marque e transfira para o time de cada ADM.</p>
      <div class="notice info">${icon('info')}<span>Colunas, nesta ordem: <b>nome ; matrícula ; camiseta ; calça ; perfil ; senha</b><br>Perfil vazio = colaborador; escreva <b>ADM</b> para administrador. Senha vazia = matrícula + iniciais do nome em maiúsculas, sem da/de/do/das/dos/e (ex.: 12345 João da Silva → <code>12345JS</code>).</span></div>
      <div class="flex" style="gap:10px;flex-wrap:wrap"><label class="btn btn-sm">${icon('doc')}Escolher arquivo CSV<input type="file" accept=".csv,.txt,text/csv,text/plain" id="iu-f" style="display:none"></label></div>
      <textarea class="input" id="iu-t" rows="8" style="font-family:var(--mono);font-size:12.5px" placeholder="nome;matricula;camiseta;calca;perfil;senha"></textarea>
      <div id="iu-prev" class="small"></div><div class="error-text" id="iu-e"></div>`,
    foot: `<button class="btn" data-close>Fechar</button><button class="btn btn-primary" id="iu-ok">${icon('people')}Cadastrar</button>`,
    onMount(win) {
      const t = $('#iu-t', win);
      let busy = false;
      const preview = () => {
        const rows = parsePeople(t.value);
        const known = new Set(S.data.users.map((u) => String(u.matricula)));
        const bad = rows.filter((r) => r.problem), old = rows.filter((r) => !r.problem && known.has(r.matricula));
        $('#iu-prev', win).innerHTML = rows.length ? `<b>${rows.length - bad.length - old.length} novo(s)</b> de ${rows.length} linha(s) · ${rows.filter((r) => r.role === 'admin').length} ADM${old.length ? ` · ${old.length} já cadastrado(s)` : ''}${bad.length ? `<br><span style="color:var(--bad)">${bad.slice(0, 8).map((r) => `linha ${r.line}: ${esc(r.problem)}`).join('<br>')}</span>` : ''}` : '';
        return rows;
      };
      t.addEventListener('input', preview);
      $('#iu-f', win).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; t.value = await f.text(); preview(); });
      $('#iu-ok', win).onclick = async () => {
        if (busy) return;
        const rows = preview(); if (!rows.length) { $('#iu-e', win).textContent = 'Cole ou escolha o arquivo com os colaboradores.'; return; }
        const known = new Set(S.data.users.map((u) => String(u.matricula)));
        // ADMs primeiro, para já existirem quando os colaboradores forem transferidos
        const todo = rows.filter((r) => !r.problem && !known.has(r.matricula)).sort((a, b) => (a.role === 'admin' ? 0 : 1) - (b.role === 'admin' ? 0 : 1));
        if (!todo.length) { $('#iu-e', win).textContent = 'Nenhum cadastro novo para criar.'; return; }
        busy = true; const btn = $('#iu-ok', win); btn.disabled = true; $('#iu-e', win).textContent = '';
        let ok = 0, stop = null; const errors = [];
        for (const r of todo) {
          $('#iu-prev', win).innerHTML = `Cadastrando ${ok + errors.length + 1} de ${todo.length}: ${esc(r.name)}…`;
          try {
            await S.api.call('saveUser', { name: r.name, matricula: r.matricula, role: r.role, password: r.password, requireChange: false, active: true, ...(r.role === 'requester' ? { sizes: { shirt: r.shirt, pants: r.pants, ...(r.shirt === SPECIAL ? { shirtNote: 'Medida a confirmar' } : {}), ...(r.pants === SPECIAL ? { pantsNote: 'Medida a confirmar' } : {}) } } : {}) });
            ok++;
          } catch (e) {
            if (e.status === 423 || e.status === 0 || e.status === 401) { stop = e.message; break; }
            errors.push({ line: r.line, message: `${r.name}: ${e.message}` });
          }
        }
        await refresh().catch(() => {}); renderSoft();
        const left = todo.length - ok - errors.length;
        $('#iu-prev', win).innerHTML = `<div class="notice ${errors.length || stop ? 'warn' : 'info'}">${icon(errors.length || stop ? 'alert' : 'checkCircle')}<span><b>${ok} cadastro(s) criado(s).</b>${stop ? `<br>Parou: ${esc(stop)} Faltam ${left}. Importe o mesmo arquivo de novo mais tarde: quem já entrou é pulado.` : ''}${errors.length ? `<br>${errors.length} não entraram:<br>${errors.slice(0, 12).map((x) => `linha ${x.line}: ${esc(x.message)}`).join('<br>')}` : ''}</span></div>`;
        if (ok) toast(`${ok} colaborador(es) cadastrado(s)`);
        busy = false; btn.disabled = false;
      };
    },
  });
}

// ---------- Importação de retiradas anteriores ----------
function parseSheet(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n').map((l, i) => ({ l: l.trim(), i: i + 1 })).filter((x) => x.l);
  if (!lines.length) return [];
  const sep = lines[0].l.includes(';') ? ';' : lines[0].l.includes('\t') ? '\t' : ',';
  const cells = (l) => l.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
  let start = 0;
  if (/matr/i.test(lines[0].l)) start = 1;
  return lines.slice(start).map(({ l, i }) => { const c = cells(l); return { line: i, matricula: c[0], kind: c[1], model: c[2], date: c[3], note: c[4] || '' }; });
}
function importWindow() {
  openWindow({
    title: 'Importar retiradas anteriores', wide: true,
    body: `<p class="muted small" style="margin:0">Use para carregar o histórico de antes do sistema. A data da última retirada de calçado define a próxima troca de cada colaborador. Os colaboradores precisam estar cadastrados${isAdmin() ? ' no seu time' : ''}.</p>
      <div class="notice info">${icon('info')}<span>Cole as linhas de uma planilha (Excel ou Google Planilhas) ou escolha um arquivo CSV, nesta ordem de colunas:<br><b>matrícula ; tipo (calçado ou uniforme) ; modelo ; data da retirada ; observação</b><br>Ex.: <code>2001;calçado;bota antiestática;15/03/2026;</code></span></div>
      <div class="flex" style="gap:10px;flex-wrap:wrap"><label class="btn btn-sm">${icon('doc')}Escolher arquivo CSV<input type="file" accept=".csv,.txt,text/csv,text/plain" id="im-f" style="display:none"></label><button type="button" class="btn btn-sm btn-plain" id="im-ex">Baixar modelo</button></div>
      <textarea class="input" id="im-t" rows="8" style="font-family:var(--mono);font-size:12.5px" placeholder="matricula;tipo;modelo;data;observacao"></textarea>
      <div id="im-prev" class="small"></div><div class="error-text" id="im-e"></div>`,
    foot: `<button class="btn" data-close>Fechar</button><button class="btn btn-primary" id="im-ok">${icon('download')}Importar</button>`,
    onMount(win) {
      const t = $('#im-t', win);
      const known = new Map(S.data.users.map((u) => [String(u.matricula), u]));
      const preview = () => {
        const rows = parseSheet(t.value);
        if (!rows.length) { $('#im-prev', win).innerHTML = ''; return rows; }
        const bad = rows.filter((r) => !known.has(String(r.matricula)));
        $('#im-prev', win).innerHTML = `<b>${rows.length} linha(s)</b>${bad.length ? ` · <span style="color:var(--bad)">${bad.length} com matrícula não encontrada (${bad.slice(0, 5).map((r) => esc(r.matricula || 'vazia')).join(', ')}${bad.length > 5 ? '…' : ''})</span>` : ''}<br>${rows.slice(0, 4).map((r) => `${esc(known.get(String(r.matricula))?.name || r.matricula)} · ${/uni|camis|cal[cç]a\b/i.test(r.kind || '') ? 'uniforme' : (footwearById(guessModel(r.model))?.short || 'calçado (modelo do perfil)')} · ${esc(r.date)}`).join('<br>')}${rows.length > 4 ? '<br>…' : ''}`;
        return rows;
      };
      t.addEventListener('input', preview);
      $('#im-f', win).addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; t.value = await f.text(); preview(); });
      $('#im-ex', win).onclick = () => downloadOrCopy('modelo-retiradas.csv', '﻿matricula;tipo;modelo;data;observacao\n2001;calçado;sapato composite antiestático;15/03/2026;\n2002;uniforme;;20/04/2026;remessa de abril\n', 'text/csv');
      $('#im-ok', win).onclick = async () => {
        const rows = preview(); if (!rows.length) { $('#im-e', win).textContent = 'Cole ou escolha as linhas para importar.'; return; }
        const btn = $('#im-ok', win); btn.disabled = true; $('#im-e', win).textContent = '';
        try {
          const r = await S.api.call('importPickups', { rows });
          await refresh(); renderSoft();
          $('#im-prev', win).innerHTML = `<div class="notice ${r.errors.length ? 'warn' : 'info'}">${icon(r.errors.length ? 'alert' : 'checkCircle')}<span><b>${r.created} retirada(s) importada(s).</b>${r.errors.length ? `<br>${r.errors.length} linha(s) não entraram:<br>${r.errors.slice(0, 12).map((x) => `linha ${x.line}: ${esc(x.message)}`).join('<br>')}` : ''}</span></div>`;
          if (r.created) { t.value = ''; toast(`${r.created} retirada(s) importada(s)`); }
        } catch (e) { $('#im-e', win).textContent = e.message; }
        btn.disabled = false;
      };
    },
  });
}

// ---------- Campanha de atualização de dados (antes de cada remessa) ----------
function campaignPeople(c) {
  return requesters().filter((u) => u.active !== false && (c.teamId === 'all' || u.ownerId === c.teamId)).sort((a, b) => a.name.localeCompare(b.name));
}
function campaignStats(c) {
  const people = campaignPeople(c);
  const byUser = new Map((S.data.confirmations || []).filter((x) => x.campaignId === c.id).map((x) => [x.userId, x]));
  const signed = people.filter((u) => byUser.has(u.id)).length;
  return { people, byUser, total: people.length, signed, pending: people.length - signed, census: [...byUser.values()].filter((x) => x.mode === 'census').length };
}
function openCampaignStats() {
  if (!isStaff()) return null;
  const c = (S.data.campaigns || []).find((x) => x.status === 'open');
  return c ? { c, ...campaignStats(c) } : null;
}
function campaignNotice() {
  const st = openCampaignStats(); if (!st) return '';
  const d = Math.ceil((st.c.deadline - Date.now()) / DAY);
  return `<div class="notice ${d < 0 && st.pending ? 'warn' : 'info'}">${icon('pen')}<span><b>${esc(st.c.title)}:</b> ${st.signed} de ${st.total} assinaram · ${d >= 0 ? `prazo em ${d} dia${d === 1 ? '' : 's'}` : `prazo vencido há ${-d} dia(s)`}. <button class="btn btn-sm btn-plain" data-go="remessas">Ver assinaturas</button></span></div>`;
}
function campaignBanner(u) {
  const c = campaignFor(u, S.data.campaigns);
  if (!c) return '';
  const cf = (S.data.confirmations || []).find((x) => x.campaignId === c.id);
  if (cf) return `<div class="notice info">${icon('checkCircle')}<span><b>Dados confirmados para “${esc(c.title)}”</b> em ${fmt.dt(cf.at)}. Camiseta e calça ficam travadas até a entrega da remessa. <button class="btn btn-sm btn-plain" data-action="viewConfirmation" data-id="${cf.id}">Ver assinatura</button></span></div>`;
  const d = Math.ceil((c.deadline - Date.now()) / DAY);
  return `<section class="card campaign-banner">
    <div class="kind-ic uniform">${icon('pen')}</div>
    <div class="stack" style="gap:6px;flex:1">
      <b style="font-size:17px">Confirme seus tamanhos para a remessa</b>
      <span style="color:var(--fg-2)">${esc(c.title)}. Confira camiseta, calça e time, e assine até <b>${dateLong(c.deadline)}</b>${d >= 0 ? ` (faltam ${d} dia${d === 1 ? '' : 's'})` : ' (prazo vencido)'}.</span>
      ${c.note ? `<span class="small">${esc(c.note)}</span>` : ''}
      <div><button class="btn btn-primary" data-action="confirmData" data-id="${c.id}">${icon('pen')}Conferir e assinar</button></div>
    </div>
  </section>`;
}
function termsHTML(c, staff = false) {
  return `<div class="declaration"><b>${esc(TERM_LOCK_TITLE)}</b><span class="small muted">${esc(c.title)} · data limite ${fmt.dateY(c.deadline)}</span>${TERM_LOCK_TEXT.map((p) => `<p style="margin:0">${esc(p)}</p>`).join('')}
      <label><input type="checkbox" id="cf-lock"> ${staff ? 'Li este termo para o colaborador, que declarou estar ciente e de acordo.' : 'Li e estou ciente e de acordo com este termo.'}</label></div>
    <div class="declaration"><b>${esc(TERM_DATA_TITLE)}</b>${TERM_DATA_TEXT.map((p) => `<p style="margin:0">${esc(p)}</p>`).join('')}
      <label><input type="checkbox" id="cf-data"> ${staff ? 'O colaborador confirmou que os dados acima estão corretos e inequívocos.' : 'Declaro que os dados acima são verdadeiros, completos e inequívocos.'}</label></div>`;
}
// quadro de assinatura (dedo, caneta ou mouse) que exporta um PNG pequeno
function signaturePad(host) {
  host.innerHTML = `<div class="sig-wrap"><canvas class="sig-pad" aria-label="Quadro de assinatura"></canvas><span class="sig-hint">Assine aqui</span><button type="button" class="btn btn-sm btn-plain sig-clear">${icon('undo')}Limpar</button></div>`;
  const cv = $('canvas', host); const hint = $('.sig-hint', host);
  let pts = 0, drawing = false, last = null, ctx = null;
  const setup = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, cv.offsetWidth * dpr); cv.height = Math.max(1, cv.offsetHeight * dpr);
    ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b1f4a'; ctx.fillStyle = '#0b1f4a';
    pts = 0; hint.style.display = '';
  };
  requestAnimationFrame(setup);
  const pos = (e) => { const r = cv.getBoundingClientRect(); const k = cv.offsetWidth / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  cv.addEventListener('pointerdown', (e) => { if (!ctx || cv.width < 2) setup(); drawing = true; try { cv.setPointerCapture(e.pointerId); } catch {} last = pos(e); ctx.beginPath(); ctx.arc(last[0], last[1], 1.2, 0, Math.PI * 2); ctx.fill(); pts++; hint.style.display = 'none'; e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!drawing) return; const p = pos(e); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; pts++; e.preventDefault(); });
  ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { drawing = false; }));
  $('.sig-clear', host).onclick = setup;
  return {
    isEmpty: () => pts < 10,
    toDataURL() {
      const w = Math.min(520, cv.width), h = Math.round((w * cv.height) / cv.width);
      const out = document.createElement('canvas'); out.width = w; out.height = h;
      out.getContext('2d').drawImage(cv, 0, 0, w, h);
      return out.toDataURL('image/png');
    },
  };
}
function confirmDataWindow(campaignId) {
  const u = S.data.user;
  const c = (S.data.campaigns || []).find((x) => x.id === campaignId) || campaignFor(u, S.data.campaigns);
  if (!c) { toast('Esta campanha já foi encerrada.', 'info'); return; }
  const cf = (S.data.confirmations || []).find((x) => x.campaignId === c.id);
  if (cf) { viewConfirmation(cf.id); return; }
  openWindow({
    title: 'Conferir dados e assinar', wide: true,
    body: `<p class="muted small" style="margin:0">${esc(c.title)} · assine até <b>${dateLong(c.deadline)}</b>. Confira com atenção: depois de assinar, camiseta e calça ficam travadas até a entrega.</p>
      <dl class="kv"><dt>Nome</dt><dd>${esc(u.name)}</dd><dt>Matrícula</dt><dd>${esc(u.matricula)}</dd><dt>Linha</dt><dd>${esc(u.sector || '—')}</dd><dt>Turno</dt><dd>${esc(u.shift || '—')}</dd></dl>
      <p class="hint" style="margin:-6px 0 0">Linha ou turno errados? Avise o seu ADM antes de assinar.</p>
      ${sizesFields(u, { footwear: false })}
      ${kitFields(defaultKit(u), u)}
      ${termsHTML(c)}
      <div class="field"><span class="label">Sua assinatura</span><div id="cf-sig"></div></div>
      <div class="error-text" id="cf-e"></div>`,
    foot: `<button class="btn" data-close>Agora não</button><button class="btn btn-primary" id="cf-ok">${icon('pen')}Assinar e confirmar</button>`,
    onMount(win, close) {
      bindSizes(win); bindKit(win);
      const pad = signaturePad($('#cf-sig', win));
      $('#cf-ok', win).onclick = async () => {
        const err = $('#cf-e', win); err.textContent = '';
        const acceptLock = $('#cf-lock', win).checked, acceptData = $('#cf-data', win).checked;
        if (!acceptLock || !acceptData) { err.textContent = 'Leia e marque as duas declarações.'; return; }
        if (pad.isEmpty()) { err.textContent = 'Assine no quadro acima.'; return; }
        const btn = $('#cf-ok', win); btn.disabled = true;
        try {
          await S.api.call('confirmData', { campaignId: c.id, sizes: readSizes(win), workTeam: $('#sz-team', win).value, kit: readKit(win), acceptLock, acceptData, signature: pad.toDataURL() });
          await refresh(); close(); renderSoft(); toast('Dados confirmados e assinados');
        } catch (e) { err.textContent = e.message; btn.disabled = false; }
      };
    },
  });
}
function viewConfirmation(id) {
  const x = (S.data.confirmations || []).find((c) => c.id === id); if (!x) return;
  const sz = x.sizes || {};
  openWindow({
    title: `Assinatura · ${x.userName}`, wide: true,
    body: `<dl class="kv"><dt>Campanha</dt><dd>${esc(x.campaignTitle)}</dd><dt>Colaborador</dt><dd>${esc(x.userName)} · ${esc(x.matricula)}</dd><dt>Linha · turno</dt><dd>${esc(x.sector || '—')} · ${esc(x.shift || '—')}</dd><dt>Time</dt><dd>${esc(x.workTeam || '—')}</dd>
        <dt>Camiseta</dt><dd>${esc(sizeLabel(sz.shirt, sz.shirtNote))}</dd><dt>Calça</dt><dd>${esc(sizeLabel(sz.pants, sz.pantsNote))}</dd>
        <dt>Peças da remessa</dt><dd>${Object.entries(x.kit || {}).map(([id, q]) => `${q}× ${esc(itemById(id)?.short || id)}`).join(' · ') || '—'}</dd>
        <dt>Assinado em</dt><dd>${fmt.dt(x.at)}</dd><dt>Coleta</dt><dd>${x.mode === 'census' ? `Modo recenseador · ${esc(x.collectedByName)}` : 'Pelo próprio colaborador no app'}</dd><dt>Termos aceitos</dt><dd>${esc(TERM_LOCK_TITLE)}; ${esc(TERM_DATA_TITLE)} (versão ${x.termsVersion})</dd></dl>
      <div class="sig-view" id="cv-sig"><span class="muted small">carregando assinatura…</span></div>`,
    foot: `${isStaff() && (isManager() || x.teamId === S.data.user.id) && (S.data.campaigns || []).some((c) => c.id === x.campaignId && c.status === 'open') ? `<button class="btn btn-danger" id="cv-undo">Desfazer assinatura</button>` : ''}<button class="btn btn-primary" data-close>Fechar</button>`,
    async onMount(win, close) {
      try { const [p] = await getPhotos([x.signatureId]); $('#cv-sig', win).innerHTML = p ? `<img src="${p.data}" alt="Assinatura de ${esc(x.userName)}">` : '<span class="muted small">Assinatura indisponível.</span>'; } catch (e) { $('#cv-sig', win).innerHTML = `<span class="muted small">${esc(e.message)}</span>`; }
      $('#cv-undo', win)?.addEventListener('click', async () => {
        if (!(await confirmWindow({ title: 'Desfazer assinatura', message: `A assinatura de ${esc(x.userName)} será apagada e camiseta e calça deixam de ficar travadas. A pessoa recebe um aviso para conferir e assinar de novo.`, confirmLabel: 'Desfazer', danger: true }))) return;
        try { await act('undoConfirmation', { id: x.id }, 'Assinatura desfeita'); close(); } catch {}
      });
    },
  });
}
function campaignWindow() {
  const d7 = new Date(Date.now() + 7 * DAY).toISOString().slice(0, 10);
  const min = new Date(Date.now() + DAY).toISOString().slice(0, 10);
  const month = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  openWindow({
    title: 'Avisar colaboradores da remessa',
    body: `<p class="muted small" style="margin:0">Cada colaborador recebe um aviso no app para conferir camiseta, calça e time, aceitar o termo de ciência e a declaração de veracidade e assinar até a data limite. Quem não usa o app pode assinar no <b>modo recenseador</b>.</p>
      <div class="field"><label for="cp-t">Nome da remessa</label><input class="input" id="cp-t" maxlength="80" value="Remessa de uniformes · ${esc(month)}"></div>
      <div class="field"><label for="cp-d">Data limite para conferir e assinar</label><input class="input" type="date" id="cp-d" min="${min}" value="${d7}"></div>
      ${isManager() ? `<div class="field"><label for="cp-s">Quem recebe</label><select class="input" id="cp-s"><option value="all">Todos os times</option>${admins().map((a) => `<option value="${a.id}">Time de ${esc(a.name)}</option>`).join('')}<option value="${S.data.user.id}">Direto com o gestor</option></select></div>` : `<p class="hint" style="margin:0">Vai para os ${requesters().filter((u) => u.active !== false).length} colaboradores do seu time.</p>`}
      <div class="field"><label for="cp-n">Recado (opcional)</label><textarea class="input" id="cp-n" rows="2" maxlength="300" placeholder="Ex.: a remessa chega no fim do mês"></textarea></div>
      <div class="error-text" id="cp-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="cp-ok">${icon('send')}Enviar aviso</button>`,
    onMount(win, close) {
      $('#cp-ok', win).onclick = async () => {
        const v = $('#cp-d', win).value; if (!v) { $('#cp-e', win).textContent = 'Escolha a data limite.'; return; }
        try {
          const r = await S.api.call('openCampaign', { title: $('#cp-t', win).value, deadline: new Date(`${v}T23:59:00`).getTime(), note: $('#cp-n', win).value, teamId: $('#cp-s', win)?.value });
          S.campSel = r.campaign.id; await refresh(); close(); go('remessas'); renderSoft(); toast(`Aviso enviado para ${r.notified} colaborador${r.notified === 1 ? '' : 'es'}`);
        } catch (e) { $('#cp-e', win).textContent = e.message; }
      };
    },
  });
}
async function signaturesHTML(id) {
  const c = (S.data.campaigns || []).find((x) => x.id === id); if (!c) return;
  const st = campaignStats(c);
  const confs = [...st.byUser.values()];
  toast('Preparando as assinaturas…', 'info');
  const sigs = new Map();
  try { (await getPhotos(confs.map((x) => x.signatureId).filter(Boolean))).forEach((p) => sigs.set(p.id, p.data)); } catch {}
  const rows = st.people.map((u) => ({ u, x: st.byUser.get(u.id) || null }));
  const groups = groupRows(rows.map((r) => ({ ...r.u, workTeam: r.x?.workTeam ?? r.u.workTeam, _x: r.x })), 'team');
  let n = 0;
  const total = st.total || rows.length;
  return (`${docHead(`Lista de assinaturas · ${esc(c.title)}`, [`Campanha <b>${esc(c.code || '')}</b>`, esc(c.teamName), c.status === 'open' ? `aberta, data limite ${fmt.dateY(c.deadline)}` : `encerrada em ${fmt.dateY(c.closedAt)}`, `documento complementar ao relatório da remessa ${esc(c.code || '')}`], [
      { l: 'Colaboradores', v: total, e: 'na campanha' },
      { l: 'Assinaram', v: st.signed, e: total ? `${Math.round((st.signed / total) * 100)}% do total` : '', hl: true },
      { l: 'Faltam assinar', v: total - st.signed, e: 'linhas em branco abaixo' },
      { l: 'Data limite', v: fmt.date(c.deadline), e: c.status === 'open' ? 'campanha aberta' : 'campanha encerrada' },
    ])}
    <div class="terms"><b>${esc(TERM_LOCK_TITLE)}.</b> ${TERM_LOCK_TEXT.map(esc).join(' ')}<br><b>${esc(TERM_DATA_TITLE)}.</b> ${TERM_DATA_TEXT.map(esc).join(' ')}</div>
    <p class="doc-text small-t">Ao assinar, cada colaborador confirma os tamanhos da sua linha e declara estar ciente dos termos acima. Assinaturas com data foram feitas no app; linhas em branco podem ser assinadas à mão.</p>
    ${groups.map((g) => `<h2>${esc(g.title)}<span>${g.list.filter((u) => u._x).length} de ${g.list.length} assinaram</span></h2><table class="dt sig-table"><colgroup><col style="width:9mm"><col><col style="width:18mm"><col style="width:22mm"><col style="width:18mm"><col style="width:34mm"><col style="width:46mm"></colgroup>
      <thead><tr><th class="c">#</th><th>Colaborador</th><th>Turno</th><th class="c">Camiseta</th><th class="c">Calça</th><th>Peças</th><th>Assinatura</th></tr></thead><tbody>
      ${g.list.map((u) => { const x = u._x; const img = x && sigs.get(x.signatureId); return `<tr><td class="c muted-t">${++n}</td><td>${docPerson(u.name, u.matricula)}</td><td>${esc(u.shift || '—')}</td><td class="c">${docSize((x?.sizes || u.sizes || {}).shirt, (x?.sizes || u.sizes || {}).shirtNote)}</td><td class="c">${docSize((x?.sizes || u.sizes || {}).pants, (x?.sizes || u.sizes || {}).pantsNote)}</td><td class="small-t">${x ? Object.entries(x.kit || {}).map(([id, q]) => `${q}× ${esc(itemById(id)?.short || id)}`).join('<br>') : ''}</td><td class="sig-cell">${img ? `<img src="${img}" alt="">` : ''}${x ? `<span class="sub-t">${fmt.dt(x.at)}${x.mode === 'census' ? ' · recenseador' : ''}</span>` : ''}</td></tr>`; }).join('')}
    </tbody></table>`).join('')}
    <div class="sign"><div>Administrador</div><div>Segurança do Trabalho</div></div>`);
}
async function printSignatures(id) { const h = await signaturesHTML(id); if (h) printDoc(h, 'portrait'); }
async function printShipmentDocs(id) {
  const a = shipmentReportHTML(id); const b = await signaturesHTML(id);
  if (a && b) printDoc(`${a}<div style="page-break-before:always"></div>${b}`, 'portrait');
}
// Relatório consolidado da remessa: todos os uniformes liberados, por modelo e tamanho, com código, preço e montante.
// Quem assinou entra com as peças e os tamanhos confirmados; quem não assinou entra pela previsão (tamanhos do cadastro × quantidade padrão).
function consolidatedReportHTML() {
  const camp = (S.data.campaigns || []).find((x) => x.status === 'open') || (S.data.campaigns || [])[0] || null;
  const st = camp ? campaignStats(camp) : null;
  const people = requesters().filter((u) => u.active !== false).sort((a, b) => a.name.localeCompare(b.name));
  const items = UNIFORMS.filter((it) => (it.access || 'all') !== 'off' && it.size !== 'none');
  const order = { shirt: SHIRT_SIZES, pants: PANTS_SIZES };
  const grid = new Map(items.map((it) => [it.id, new Map()]));
  const cell = (it, size) => { const g = grid.get(it.id); if (!g.has(size)) g.set(size, { signed: 0, forecast: 0, people: 0 }); return g.get(size); };
  const teams = new Map();
  let signedPeople = 0, noSize = 0;
  people.forEach((u) => {
    const x = st?.byUser.get(u.id) || null;
    if (x) signedPeople++;
    const sizes = x?.sizes || u.sizes || {};
    const kit = x ? (x.kit || {}) : defaultKit(u);
    const owner = admins().find((a) => a.id === u.ownerId);
    const tk = owner ? owner.id : 'direct';
    const t = teams.get(tk) || { name: owner ? `Time de ${owner.name}` : 'Direto com o gestor', total: 0, signed: 0, qty: 0, value: 0 };
    t.total++; if (x) t.signed++;
    if (!sizes.shirt || !sizes.pants) noSize++;
    items.forEach((it) => {
      const q = Number(kit[it.id] || 0); if (!q) return;
      const raw = sizes[it.size];
      const size = !raw ? 'Sem tamanho' : raw === SPECIAL ? 'Especial' : String(raw);
      const c = cell(it, size); if (x) c.signed += q; else c.forecast += q; c.people++;
      t.qty += q; t.value += q * (it.price || 0);
    });
    teams.set(tk, t);
  });
  const rank = (it, z) => { const i = (order[it.size] || []).indexOf(z); return i < 0 ? 999 + (z === 'Especial' ? 0 : 1) : i; };
  let gQty = 0, gSigned = 0, gValue = 0;
  const blocks = items.map((it) => {
    const g = grid.get(it.id);
    const sizes = [...new Set([...Object.keys(it.codes || {}), ...g.keys()])].sort((a, b) => rank(it, a) - rank(it, b));
    let sq = 0, ss = 0, sv = 0;
    const rows = sizes.map((z) => {
      const c = g.get(z) || { signed: 0, forecast: 0, people: 0 };
      const q = c.signed + c.forecast; const v = q * (it.price || 0); sq += q; ss += c.signed; sv += v;
      const code = it.codes?.[z] || '';
      return `<tr class="${q ? '' : 'zero'}"><td class="c"><b>${esc(z)}</b></td><td class="mono">${code ? esc(code) : '<span class="warn-t">sem código</span>'}</td><td class="r">${c.people || '—'}</td><td class="r">${c.signed || '—'}</td><td class="r">${c.forecast || '—'}</td><td class="r"><b>${q || '—'}</b></td><td class="r">${fmt.money(it.price)}</td><td class="r">${q ? fmt.money(v) : '—'}</td></tr>`;
    }).join('');
    gQty += sq; gSigned += ss; gValue += sv;
    return { it, sq, sv, html: `<section class="doc-block"><div class="blk-head"><span class="swatch" style="background:${esc(it.color || '#5B6472')}"></span><b>${esc(it.label)}</b><span>${it.access === 'coord' ? 'só coordenadores · ' : ''}${it.brand ? `${esc(it.brand)} · ` : ''}preço unitário ${fmt.money(it.price)}</span></div>
      <table class="grid-t"><thead><tr><th class="c">Tamanho</th><th>Código SAP</th><th class="r">Colab.</th><th class="r">Qtd. assinada</th><th class="r">Qtd. prevista</th><th class="r">Qtd. total</th><th class="r">Preço unit.</th><th class="r">Valor</th></tr></thead>
      <tbody>${rows}</tbody><tfoot><tr><td colspan="3">Subtotal · ${esc(it.short || it.label)}</td><td class="r">${ss}</td><td class="r">${sq - ss}</td><td class="r">${sq}</td><td></td><td class="r">${fmt.money(sv)}</td></tr></tfoot></table></section>` };
  });
  const total = people.length;
  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '—');
  const contract = S.data.catalog?.contract || {};
  const missingCodes = items.reduce((a, it) => a + [...(grid.get(it.id)?.entries() || [])].filter(([z, c]) => c.signed + c.forecast > 0 && !it.codes?.[z]).length, 0);
  return `<h1>Relatório consolidado da remessa de uniformes</h1>
    <div class="doc-sub">${camp ? `Campanha <b>${esc(camp.code || '')}</b> · ${esc(camp.title)} · ${camp.status === 'open' ? `aberta, data limite ${fmt.dateY(camp.deadline)}` : `encerrada em ${fmt.dateY(camp.closedAt)}`}${camp.sapOrder ? ` · pedido SAP <b>${esc(camp.sapOrder)}</b>` : ''}` : 'Sem campanha de remessa aberta: as quantidades são a previsão a partir do cadastro'}${isAdmin() ? ` · time de ${esc(S.data.user.name)}` : ''}</div>
    <div class="kpis">
      <div><span>Colaboradores cadastrados</span><b>${total}</b><em>ativos${isAdmin() ? ' no seu time' : ''}</em></div>
      <div><span>Assinaram o termo</span><b>${signedPeople}</b><em>${pct(signedPeople, total)} do total</em></div>
      <div><span>Faltam assinar</span><b>${total - signedPeople}</b><em>${camp ? 'entram pela previsão' : 'sem campanha aberta'}</em></div>
      <div><span>Peças na remessa</span><b>${fmt.n(gQty)}</b><em>${fmt.n(gSigned)} confirmadas</em></div>
      <div class="hl"><span>Montante geral</span><b>${fmt.money(gValue)}</b><em>preços do contrato</em></div>
    </div>
    <h2>Resumo por modelo</h2>
    <table class="grid-t"><thead><tr><th>Modelo</th><th>Quem pode pedir</th><th class="r">Preço unit.</th><th class="r">Qtd. total</th><th class="r">Valor</th><th class="r">% do montante</th></tr></thead><tbody>
      ${blocks.map((b) => `<tr><td><span class="swatch" style="background:${esc(b.it.color || '#5B6472')}"></span>${esc(b.it.label)}</td><td>${esc(ACCESS_LABEL[b.it.access || 'all'])}</td><td class="r">${fmt.money(b.it.price)}</td><td class="r"><b>${b.sq}</b></td><td class="r">${fmt.money(b.sv)}</td><td class="r">${pct(b.sv, gValue)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td colspan="3">Montante geral</td><td class="r">${gQty}</td><td class="r">${fmt.money(gValue)}</td><td class="r">100%</td></tr></tfoot></table>
    ${isManager() && teams.size ? `<h2>Por time</h2><table class="grid-t"><thead><tr><th>Time</th><th class="r">Cadastrados</th><th class="r">Assinaram</th><th class="r">Faltam</th><th class="r">Peças</th><th class="r">Valor</th></tr></thead><tbody>
      ${[...teams.values()].sort((a, b) => a.name.localeCompare(b.name)).map((t) => `<tr><td>${esc(t.name)}</td><td class="r">${t.total}</td><td class="r">${t.signed} <span class="muted-t">(${pct(t.signed, t.total)})</span></td><td class="r">${t.total - t.signed}</td><td class="r">${t.qty}</td><td class="r">${fmt.money(t.value)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td>Total</td><td class="r">${total}</td><td class="r">${signedPeople}</td><td class="r">${total - signedPeople}</td><td class="r">${gQty}</td><td class="r">${fmt.money(gValue)}</td></tr></tfoot></table>` : ''}
    <h2>Grade por modelo e tamanho</h2>
    ${blocks.map((b) => b.html).join('')}
    <div class="doc-total"><span>Montante geral da remessa</span><b>${fmt.money(gValue)}</b><em>${fmt.n(gQty)} peças · ${signedPeople} de ${total} colaboradores assinaram o termo</em></div>
    <h2>Observações</h2>
    <ul class="doc-notes">
      <li><b>Qtd. assinada</b>: peças e tamanhos confirmados pelo colaborador ao assinar o termo${camp ? ` da campanha ${esc(camp.code || '')}` : ''}. <b>Qtd. prevista</b>: quem ainda não assinou entra com os tamanhos do cadastro e a quantidade padrão de cada peça no catálogo.</li>
      ${noSize ? `<li>${noSize} colaborador${noSize === 1 ? '' : 'es'} sem tamanho de camiseta ou calça no cadastro: as peças aparecem na linha “Sem tamanho”.</li>` : ''}
      ${missingCodes ? `<li>${missingCodes} combinação(ões) de modelo e tamanho com peças e <b>sem código SAP</b> no catálogo: confira antes de emitir o pedido.</li>` : ''}
      <li>Preços unitários do catálogo${contract.number ? `, contrato nº ${esc(contract.number)}${contract.supplier ? ` (${esc(contract.supplier)})` : ''}${contract.end ? `, vigente até ${fmt.dateY(contract.end)}` : ''}` : ''}. Itens cadastrados e não liberados ficam fora deste relatório.</li>
    </ul>
    <div class="sign"><div>Elaborado por<br><b>${esc(S.data.user.name)}</b></div><div>Aprovação · Gestão</div><div>Compras</div></div>`;
}
function shipmentReportHTML(id) {
  const c = (S.data.campaigns || []).find((x) => x.id === id); if (!c) return '';
  const R = shipmentReport(c, S.data.confirmations);
  const st = campaignStats(c);
  const contract = S.data.catalog?.contract || {};
  return `<h1>Relatório de remessa de uniformes · ${esc(c.title)}</h1>
    <div class="meta"><span>Electrolux Group · ${esc(settings().plantName)} · ${esc(c.teamName)}${contract.number ? ` · contrato ${esc(contract.number)}${contract.supplier ? ` (${esc(contract.supplier)})` : ''}` : ''}</span><span>Emitido em ${new Date().toLocaleString('pt-BR')} por ${esc(S.data.user.name)}</span></div>
    <div class="meta"><span><b>${esc(c.code || '')}</b> · documento complementar: Lista de assinaturas ${esc(c.code || '')}</span><span>${R.frozen ? `<b>Relatório fechado</b> em ${fmt.dt(R.closedAt)} por ${esc(R.closedByName || '')} · quantidades e preços congelados` : '<b>Relatório em aberto</b> · parcial, muda a cada nova assinatura'}</span></div>
    <div class="sum"><table><tbody>
      <tr><th>Aberta em</th><td>${fmt.dateY(c.createdAt)} por ${esc(c.byName)}</td></tr><tr><th>Data limite</th><td>${fmt.dateY(c.deadline)}</td></tr>
      <tr><th>Colaboradores que assinaram</th><td>${R.signed} de ${c.status === 'open' ? st.total : (R.signed + (st.total - st.signed))}</td></tr>
      <tr><th>Total de peças</th><td><b>${fmt.n(R.totalQty)}</b></td></tr><tr><th>Valor total estimado</th><td><b>${fmt.money(R.totalValue)}</b></td></tr>
    </tbody></table></div>
    <h2>Resumo por peça</h2>
    <table><thead><tr><th>Código do item</th><th>Peça</th><th>Colaboradores que usam</th><th>Quantidade</th><th>Preço unitário</th><th>Valor</th></tr></thead><tbody>
      ${R.items.map((x) => `<tr><td>${esc(x.code || (x.sizes.some((z) => z.code) ? 'por tamanho' : '—'))}</td><td>${esc(x.label)}</td><td>${x.people}</td><td><b>${x.qty}</b></td><td>${fmt.money(x.unitPrice)}</td><td>${fmt.money(x.value)}</td></tr>`).join('')}
      <tr><td></td><td><b>Total</b></td><td></td><td><b>${R.totalQty}</b></td><td></td><td><b>${fmt.money(R.totalValue)}</b></td></tr>
    </tbody></table>
    <h2>Grade por peça e tamanho</h2>
    <table><thead><tr><th>Código do item</th><th>Peça</th><th>Tamanho</th><th>Colaboradores</th><th>Quantidade</th><th>Valor</th></tr></thead><tbody>
      ${R.items.map((x) => x.sizes.map((z, i) => `<tr><td>${esc(z.code || (i ? '' : x.code || '—'))}</td><td>${i ? '' : esc(x.label)}</td><td><b>${esc(z.size)}</b></td><td>${z.people}</td><td><b>${z.qty}</b></td><td>${fmt.money(z.qty * x.unitPrice)}</td></tr>`).join('')).join('')}
    </tbody></table>
    ${st.pending && c.status === 'open' ? `<p style="font-size:8pt">${st.pending} colaborador(es) ainda não assinaram e não entram nas quantidades acima.</p>` : ''}
    <p style="font-size:8pt">As quantidades vêm das confirmações assinadas na Lista de assinaturas ${esc(c.code || '')}: cada colaborador informou as peças que usa e confirmou os tamanhos. Os preços são os do catálogo ${R.frozen ? 'no dia do fechamento' : 'de hoje'}.</p>
    <div class="sign"><div>Responsável pela remessa</div><div>Compras</div></div>`;
}
function reportCard(c) {
  const R = shipmentReport(c, S.data.confirmations);
  return `<section class="card stack">
    <div class="card-head"><h3>Relatório da remessa</h3>${R.frozen ? '<span class="pill cancelled">Fechado</span>' : '<span class="pill ready">Em aberto</span>'}<span class="sub right">${R.frozen ? `fechado em ${fmt.dateY(R.closedAt)} junto com a lista de assinaturas` : 'parcial: soma as peças de quem já assinou'}</span></div>
    ${R.items.length ? `<div class="table-wrap" style="box-shadow:none;border:1px solid var(--sep)"><table class="data"><thead><tr><th>Código</th><th>Peça</th><th>Tamanhos</th><th class="r">Pessoas</th><th class="r">Qtd.</th><th class="r">Preço</th><th class="r">Valor</th></tr></thead><tbody>
      ${R.items.map((x) => `<tr style="cursor:default"><td class="num">${esc(x.code || (x.sizes.some((z) => z.code) ? 'por tamanho' : '—'))}</td><td><b>${esc(x.short)}</b></td><td class="small">${x.sizes.map((z) => `${esc(z.size)}: ${z.qty}`).join(' · ')}</td><td class="r">${x.people}</td><td class="r"><b>${x.qty}</b></td><td class="r">${fmt.money(x.unitPrice)}</td><td class="r">${fmt.money(x.value)}</td></tr>`).join('')}
      <tr style="cursor:default"><td></td><td><b>Total</b></td><td></td><td class="r">${R.signed}</td><td class="r"><b>${R.totalQty}</b></td><td></td><td class="r"><b>${fmt.money(R.totalValue)}</b></td></tr></tbody></table></div>` : empty('box', 'Ninguém assinou ainda', 'As peças entram no relatório conforme as pessoas assinam.')}
    <div class="flex" style="flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-action="printShipmentDocs" data-id="${c.id}">${icon('printer')}Imprimir relatório + assinaturas</button><button class="btn btn-sm" data-action="printShipmentReport" data-id="${c.id}">Só o relatório</button><button class="btn btn-sm" data-action="printSignatures" data-id="${c.id}">Só as assinaturas</button></div>
  </section>`;
}
// peças de uniforme que o colaborador usa na remessa
function kitFields(kit, u) {
  return `<div class="field"><span class="label">Peças que você usa nesta remessa <span class="muted" style="font-weight:400">(até ${settings().maxShirtsPerRequest} camisetas e ${settings().maxPantsPerRequest} calças)</span></span>${uniformsFor(u).map((it) => `<div class="qty-row"><div class="kind-ic uniform" style="color:${esc(it.color || 'var(--tint)')}">${icon(it.size === 'pants' ? 'pants' : 'shirt')}</div><div class="grow"><b>${esc(it.label)}</b><div class="small muted">${it.size === 'none' ? 'Tamanho único' : `Tamanho de ${it.size === 'pants' ? 'calça' : 'camiseta'}`}</div></div>
    <div class="stepper"><button type="button" data-kit="${it.id}" data-d="-1" aria-label="Menos">−</button><input id="kit-${it.id}" inputmode="numeric" value="${kit[it.id] || 0}" readonly><button type="button" data-kit="${it.id}" data-d="1" aria-label="Mais">+</button></div></div>`).join('')}</div>`;
}
function bindKit(root) {
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-kit]'); if (!b) return; e.preventDefault(); const inp = $(`#kit-${b.dataset.kit}`, root); const d = Number(b.dataset.d); const kind = itemById(b.dataset.kit)?.size; const cap = kind === 'shirt' ? settings().maxShirtsPerRequest : kind === 'pants' ? settings().maxPantsPerRequest : 10; const tot = $$('[id^="kit-"]', root).filter((x) => itemById(x.id.slice(4))?.size === kind).reduce((a, x) => a + Number(x.value || 0), 0); if (d > 0 && (kind === 'shirt' || kind === 'pants') && tot >= cap) { toast(kind === 'pants' ? `No máximo ${cap} calça${cap === 1 ? '' : 's'} por colaborador.` : `No máximo ${cap} camiseta${cap === 1 ? '' : 's'} por colaborador.`, 'err'); return; } inp.value = Math.max(0, Math.min(10, Number(inp.value || 0) + d)); });
}
const readKit = (root) => Object.fromEntries(UNIFORMS.map((it) => [it.id, Number($(`#kit-${it.id}`, root)?.value || 0)]).filter(([, q]) => q > 0));

// ---------- Modo recenseador ----------
function censusState() {
  return (S.census ||= { campaignId: (S.data.campaigns || []).find((x) => x.status === 'open')?.id || '', team: 'all', adm: 'all', idx: null, ids: [] });
}
function censusPeople() {
  const C = censusState();
  return requesters().filter((u) => u.active !== false)
    .filter((u) => !isManager() || C.adm === 'all' || (C.adm === 'direct' ? !admins().some((a) => a.id === u.ownerId) : u.ownerId === C.adm))
    .filter((u) => C.team === 'all' || (C.team === '-' ? !u.workTeam : u.workTeam === C.team))
    .filter((u) => { const c = (S.data.campaigns || []).find((x) => x.id === C.campaignId); return !c || c.teamId === 'all' || u.ownerId === c.teamId; })
    .sort((a, b) => (a.workTeam || '~').localeCompare(b.workTeam || '~') || a.name.localeCompare(b.name));
}
const censusSigned = (userId) => { const C = censusState(); return !!C.campaignId && (S.data.confirmations || []).some((x) => x.campaignId === C.campaignId && x.userId === userId); };

// ---------- Trilha da remessa e próximos passos ----------
function journey(c, st, canClose) {
  const open = c.status === 'open';
  const delivered = !open && (S.data.shipments || []).some((x) => x.at >= (c.closedAt || c.createdAt));
  const b = (action, label, ic, extra = '', cls = 'btn-tint') => `<button class="btn btn-sm ${cls}" data-action="${action}" ${extra}>${icon(ic)}${label}</button>`;
  const steps = [
    { ic: 'send', t: 'Aviso enviado', d: `${fmt.date(c.createdAt)} · prazo ${fmt.date(c.deadline)}`, done: true, act: open && st.pending ? b('remindCampaign', `Lembrar ${st.pending}`, 'bell', `data-id="${c.id}"`, '') : '' },
    { ic: 'pen', t: 'Assinaturas', d: `${st.signed} de ${st.total} assinaram`, done: !open || (st.total > 0 && !st.pending), act: open ? b('censusStart', 'Recensear', 'clipboard', `data-camp="${c.id}"`) : b('printSignatures', 'Lista', 'printer', `data-id="${c.id}"`, '') },
    { ic: 'tag', t: 'Pedido SAP', d: c.sapOrder ? `<b class="mono">${esc(c.sapOrder)}</b>` : 'nº do pedido da remessa', done: !!c.sapOrder, act: b('campOrder', c.sapOrder ? 'Corrigir' : 'Informar', 'tag', `data-id="${c.id}"`, c.sapOrder ? '' : 'btn-tint') },
    { ic: 'clipboard', t: 'Fechar e relatório', d: open ? 'congela quantidades e preços' : `fechado em ${fmt.date(c.closedAt)}`, done: !open, act: open ? (canClose ? b('closeCampaign', 'Encerrar', 'lock', `data-id="${c.id}"`, 'btn-danger') : '') : b('printShipmentDocs', 'Imprimir', 'printer', `data-id="${c.id}"`, '') },
    { ic: 'scissors', t: 'Etiquetas', d: 'uniforme de cada pessoa junto', done: false, act: b('lblCamp', 'Gerar', 'scissors', `data-id="${c.id}"`) },
    { ic: 'truck', t: 'Entrega', d: delivered ? 'remessa registrada' : 'registrar a chegada', done: delivered, act: delivered ? '' : b('shipment', 'Registrar', 'box', '', '') },
  ];
  let now = steps.findIndex((x) => !x.done && x.t !== 'Etiquetas');
  if (now < 0) now = steps.length - 1;
  if (!open && !delivered) now = 4;
  return `<section class="card journey-card"><div class="card-head"><h3>Trilha da remessa ${esc(c.code || '')}</h3><span class="sub right">cada passo abre a próxima tarefa</span></div>
    <ol class="journey">${steps.map((x, i) => `<li class="j-step ${x.done ? 'done' : i === now ? 'now' : 'todo'}"><span class="j-dot">${x.done ? icon('check') : icon(x.ic)}</span><span class="j-t"><small>${i + 1}</small>${x.t}</span><span class="j-d">${x.d}</span>${x.act ? `<span class="j-act">${x.act}</span>` : ''}</li>`).join('')}</ol></section>`;
}
function nextSteps(missing) {
  const R = S.data.requests; const n = (st) => R.filter((r) => st.includes(r.status)).length;
  const items = [];
  const plural = (k, a, b) => (k === 1 ? a : b);
  const camp = openCampaignStats();
  if (n(['pending_adm', 'appeal'])) items.push({ ic: 'inbox', c: 'c-orange', t: `Decidir ${n(['pending_adm', 'appeal'])} ${plural(n(['pending_adm', 'appeal']), 'pedido', 'pedidos')}`, d: 'gerar a requisição ou recusar com motivo', a: 'data-action="wfTab" data-v="adm"' });
  if (n(['approved'])) items.push({ ic: 'tag', c: 'c-indigo', t: `Informar o pedido SAP de ${n(['approved'])} ${plural(n(['approved']), 'pedido', 'pedidos')}`, d: 'nº do pedido e código do item (10 caracteres)', a: 'data-action="wfTab" data-v="sap"' });
  if (camp?.pending && camp.c.status === 'open') items.push({ ic: 'pen', c: camp.c.deadline < Date.now() ? 'c-red' : 'c-blue', t: `Colher ${camp.pending} ${plural(camp.pending, 'assinatura', 'assinaturas')} da ${esc(camp.c.code || 'remessa')}`, d: `${camp.signed} de ${camp.total} assinaram · prazo ${fmt.date(camp.c.deadline)}`, a: 'data-go="remessas"' });
  if (camp && !camp.c.sapOrder) items.push({ ic: 'tag', c: 'c-purple', t: `Informar o pedido SAP da ${esc(camp.c.code || 'remessa')}`, d: 'aparece no relatório e nas etiquetas de uniforme', a: `data-action="campOrder" data-id="${camp.c.id}"` });
  if (n(['ordered', 'ready'])) items.push({ ic: 'scissors', c: 'c-teal', t: `Imprimir etiquetas de ${n(['ordered', 'ready'])} ${plural(n(['ordered', 'ready']), 'pedido', 'pedidos')} para retirada`, d: 'com código do item e nº do pedido SAP', a: 'data-action="lblPickup"' });
  if (missing) items.push({ ic: 'ruler', c: 'c-gray', t: `Completar o cadastro de ${missing} ${plural(missing, 'pessoa', 'pessoas')}`, d: 'faltam tamanhos, time ou turno', a: 'data-go="tamanhos"' });
  return `<section class="card next-card"><div class="card-head"><h3>Próximos passos</h3><span class="sub right">${items.length ? `${items.length} ${plural(items.length, 'tarefa', 'tarefas')}` : 'tudo em dia'}</span></div>
    ${items.length ? `<div class="glist">${items.map((x) => `<button class="grow-row" ${x.a}><span class="app-ic ${x.c}">${icon(x.ic)}</span><span class="txt"><b>${x.t}</b><span>${x.d}</span></span>${icon('chevron')}</button>`).join('')}</div>` : `<div class="all-good">${icon('checkCircle')}<span>Nenhuma tarefa pendente agora. Os pedidos novos e as remessas aparecem aqui.</span></div>`}</section>`;
}

// ---------- Etiquetas ----------
// calçado: uma etiqueta separada · uniforme: todas as peças da pessoa (ou do pedido) juntas · sempre com código do item e nº do pedido
const LABEL_FORMATS = {
  p: { name: 'Pequena', w: 64, h: 33.5, cols: 3, rows: 8 },
  m: { name: 'Média', w: 96, h: 45, cols: 2, rows: 6 },
  g: { name: 'Grande', w: 96, h: 67, cols: 2, rows: 4 },
};
function labelState() {
  const open = (S.data.campaigns || []).find((c) => c.status === 'open') || (S.data.campaigns || [])[0];
  return (S.labels ||= { types: { footwear: true, uniform: true }, size: 'm', source: open ? `campaign:${open.id}` : 'current', adm: 'all', team: 'all', shift: 'all', sort: 'team' });
}
function buildLabels(opts = {}) {
  const L = labelState();
  const src = opts.only ? 'pickup' : L.source;
  const inFilter = (u) => !!opts.only || (!isManager() || L.adm === 'all' || (L.adm === 'direct' ? !admins().some((a) => a.id === u.ownerId) : u.ownerId === L.adm))
    && (L.team === 'all' || (L.team === '-' ? !u.workTeam : u.workTeam === L.team)) && (L.shift === 'all' || u.shift === L.shift);
  const person = (u, over = {}) => ({ id: u.id, name: u.name, matricula: u.matricula, workTeam: over.workTeam ?? u.workTeam, shift: over.shift ?? u.shift, ownerName: u.ownerName, ownerId: u.ownerId });
  const footLabel = (p, model, size, sizeNote, code, order, ref) => ({ type: 'footwear', p, model, size, sizeNote, code, order, ref });
  const uniLabel = (p, lines, order, ref) => ({ type: 'uniform', p, lines, order, ref });
  const uniLine = (id, qty, sizes, code) => { const it = itemById(id) || {}; const key = it.size === 'none' ? null : it.size; return { name: it.short || it.label || id, size: key ? (sizes?.[key] === SPECIAL ? 'ESP' : sizes?.[key] || '—') : 'Único', qty, code: code || codeFor(it, key ? sizes?.[key] : null) }; };
  const out = [];
  if (src === 'pickup') {
    S.data.requests.filter((r) => (opts.only ? r.id === opts.only : ['ordered', 'ready'].includes(r.status))).forEach((r) => {
      const u = S.data.users.find((x) => x.id === r.userId) || { id: r.userId, name: r.userName, matricula: r.matricula, workTeam: r.workTeam, shift: r.shift, ownerName: r.teamName, ownerId: r.teamId };
      if (!inFilter(u)) return;
      const p = person(u, { workTeam: r.workTeam || u.workTeam, shift: r.shift || u.shift });
      const foot = r.items.filter((i) => i.piece === 'footwear'); const uni = r.items.filter((i) => i.piece !== 'footwear');
      foot.forEach((i) => out.push(footLabel(p, i.model, i.size, i.sizeNote, i.sapItem || i.itemCode || codeFor(footwearById(i.model), i.size) || '', r.sapOrder || '', r.code)));
      if (uni.length) out.push(uniLabel(p, uni.map((i) => ({ name: itemById(i.piece)?.short || i.label, size: i.size ? (i.size === SPECIAL ? 'ESP' : i.size) : 'Único', qty: i.qty || 1, code: i.sapItem || i.itemCode || codeFor(itemById(i.piece), i.size) || '' })), r.sapOrder || '', r.code));
    });
  } else if (src.startsWith('campaign:')) {
    const c = (S.data.campaigns || []).find((x) => `campaign:${x.id}` === src);
    if (c) (S.data.confirmations || []).filter((x) => x.campaignId === c.id).forEach((x) => {
      const u = S.data.users.find((y) => y.id === x.userId) || { id: x.userId, name: x.userName, matricula: x.matricula, ownerName: x.teamName, ownerId: x.teamId };
      const p = person(u, { workTeam: x.workTeam, shift: x.shift });
      if (!inFilter(p)) return;
      const lines = Object.entries(x.kit || {}).filter(([, q]) => q > 0).map(([id, q]) => uniLine(id, q, x.sizes));
      if (lines.length) out.push(uniLabel(p, lines, c.sapOrder || '', c.code));
    });
  } else {
    requesters().filter((u) => u.active !== false && inFilter(u)).forEach((u) => {
      const p = person(u);
      out.push(footLabel(p, u.footwearModel, u.sizes?.shoe, u.sizes?.shoeNote, codeFor(footwearById(u.footwearModel), u.sizes?.shoe) || '', '', ''));
      const lines = Object.entries(defaultKit(u)).map(([id, q]) => uniLine(id, q, u.sizes));
      if (lines.length) out.push(uniLabel(p, lines, '', ''));
    });
  }
  const shown = opts.only ? out : out.filter((x) => L.types[x.type]);
  const byTeam = (a, b) => (a.p.workTeam || '~').localeCompare(b.p.workTeam || '~') || a.p.name.localeCompare(b.p.name);
  const byName = (a, b) => a.p.name.localeCompare(b.p.name);
  const tOrd = (a, b) => (a.type === 'footwear' ? 0 : 1) - (b.type === 'footwear' ? 0 : 1);
  return shown.sort((a, b) => (L.sort === 'type' ? tOrd(a, b) || byTeam(a, b) : L.sort === 'name' ? byName(a, b) || tOrd(a, b) : byTeam(a, b) || tOrd(a, b)));
}
function labelHTML(x, size) {
  const f = LABEL_FORMATS[size];
  const style = `width:${f.w}mm;height:${f.h}mm`;
  const meta = [x.p.workTeam, x.p.shift, x.p.ownerName && `ADM ${x.p.ownerName}`].filter(Boolean).join(' · ');
  const order = `<span class="lbl-order"><span>Pedido</span><b>${x.order ? esc(x.order) : '<i class="lbl-blank"></i>'}</b></span>`;
  const head = (kind) => `<div class="lbl-band ${kind}"><span class="lbl-kind">${kind === 'footwear' ? 'Calçado' : 'Uniforme'}</span>${order}</div>`;
  if (x.type === 'footwear') {
    const m = footwearById(x.model);
    return `<div class="lbl lbl-${size} lbl-foot" style="${style}">${head('footwear')}
      <div class="lbl-row"><div class="lbl-main"><div class="lbl-name">${esc(x.p.name)}</div><div class="lbl-meta">Mat. ${esc(x.p.matricula)}${meta ? ` · ${esc(meta)}` : ''}</div><div class="lbl-model">${esc(m?.short || 'Modelo não informado')}${x.size === SPECIAL && x.sizeNote ? ` · ${esc(x.sizeNote)}` : ''}</div></div><div class="lbl-num"><span>nº</span><b>${esc(x.size ? (x.size === SPECIAL ? 'ESP' : x.size) : '—')}</b></div></div>
      <div class="lbl-code"><span>Item</span><b>${x.code ? esc(x.code) : '<i class="lbl-blank"></i>'}</b>${x.ref ? `<em>${esc(x.ref)}</em>` : ''}</div></div>`;
  }
  return `<div class="lbl lbl-${size} lbl-uni" style="${style}">${head('uniform')}
    <div class="lbl-name">${esc(x.p.name)}</div><div class="lbl-meta">Mat. ${esc(x.p.matricula)}${meta ? ` · ${esc(meta)}` : ''}${x.ref ? ` · ${esc(x.ref)}` : ''}</div>
    <table class="lbl-lines"><tbody>${x.lines.map((l) => `<tr><td class="q">${l.qty}×</td><td class="n">${esc(l.name)}</td><td class="s">${esc(l.size)}</td><td class="c">${esc(l.code || '')}</td></tr>`).join('')}</tbody></table></div>`;
}
function printLabels(opts = {}) {
  const L = labelState(); const f = LABEL_FORMATS[L.size];
  const labels = buildLabels(opts); if (!labels.length) return toast('Nenhuma etiqueta para imprimir', 'info');
  const per = f.cols * f.rows; const pages = [];
  for (let i = 0; i < labels.length; i += per) pages.push(labels.slice(i, i + per));
  const sheets = pages.map((p, i) => `<div class="label-page"><div class="label-grid" style="grid-template-columns:repeat(${f.cols}, ${f.w}mm);grid-auto-rows:${f.h}mm">${p.map((x) => labelHTML(x, L.size)).join('')}</div><div class="label-foot">Etiquetas · ${esc(settings().plantName)} · folha ${i + 1} de ${pages.length} · recorte nas linhas tracejadas</div></div>`).join('');
  $('#print-root').innerHTML = `<style>@media print { @page { size: A4 portrait; margin: 0; } }</style>${sheets}`;
  showDocument(opts.only ? `Etiquetas do pedido ${S.data.requests.find((r) => r.id === opts.only)?.code || ''}` : 'Etiquetas para recortar', sheets, `${labels.length} etiqueta${labels.length === 1 ? '' : 's'} · ${pages.length} folha${pages.length === 1 ? '' : 's'} A4 · ${f.name.toLowerCase()} ${f.w} × ${f.h} mm`);
}
function campOrderWindow(id) {
  const c = (S.data.campaigns || []).find((x) => x.id === id); if (!c) return;
  openWindow({
    title: `Pedido SAP · ${c.code || c.title}`,
    body: `<p class="muted small" style="margin:0">O número do pedido de compra da remessa aparece no relatório e em todas as etiquetas de uniforme.</p>
      <div class="field"><label for="co-o">Número do pedido SAP (10 caracteres)</label><input class="input num" id="co-o" maxlength="10" value="${esc(c.sapOrder || '')}" autocapitalize="characters" style="font-family:var(--mono);letter-spacing:.1em;font-size:20px"></div><div class="error-text" id="co-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="co-ok">Salvar</button>`,
    onMount(win, close) { $('#co-ok', win).onclick = async () => { try { await act('setCampaignOrder', { id, sapOrder: $('#co-o', win).value }, 'Pedido da remessa salvo'); close(); } catch (e) { $('#co-e', win).textContent = e.message; } }; },
  });
}

// ---------- Catálogo e contrato ----------
function contractCard(compact = false) {
  const c = S.data.catalog?.contract || {};
  const canEdit = isManager() || isBuyer();
  if (!c.number) return canEdit ? `<div class="notice info">${icon('doc')}<span>Nenhum contrato vigente cadastrado. <button class="btn btn-sm btn-plain" data-action="editContract">Cadastrar contrato</button></span></div>` : '';
  const left = c.end ? Math.ceil((c.end - Date.now()) / DAY) : null;
  const warn = left != null && left <= 60;
  if (compact) return `<div class="notice ${warn ? 'warn' : 'info'}">${icon('doc')}<span><b>Contrato vigente nº ${esc(c.number)}</b>${c.supplier ? ` · ${esc(c.supplier)}` : ''}${c.end ? ` · ${left >= 0 ? `vence em ${fmt.dateY(c.end)} (${left} dias)` : `venceu em ${fmt.dateY(c.end)}`}` : ''}. <button class="btn btn-sm btn-plain" data-go="catalogo">Catálogo</button></span></div>`;
  return `<section class="card contract-card">
    <div class="kind-ic footwear">${icon('doc')}</div>
    <div class="stack" style="gap:4px;flex:1;min-width:0">
      <span class="k-label">Contrato vigente</span>
      <b style="font-size:22px" class="num">${esc(c.number)}</b>
      <span style="color:var(--fg-2)">${esc(c.supplier || 'Fornecedor não informado')}${c.start || c.end ? ` · vigência ${c.start ? fmt.dateY(c.start) : '—'} a ${c.end ? fmt.dateY(c.end) : '—'}` : ''}</span>
      ${left != null ? `<span>${left >= 0 ? `<span class="pill ${warn ? 'pending_adm' : 'delivered'}">${left} dias para o fim</span>` : '<span class="pill declined">Vencido</span>'}</span>` : ''}
      ${c.note ? `<span class="small muted">${esc(c.note)}</span>` : ''}
    </div>
    ${canEdit ? `<button class="btn btn-sm" data-action="editContract">${icon('edit')}Alterar</button>` : ''}
  </section>`;
}
function itemWindow(it, kind) {
  const isNew = !it;
  it = it || { kind, active: true, size: kind === 'footwear' ? 'shoe' : 'shirt', type: 'sapato', color: '#1F4FA3' };
  const foot = it.kind === 'footwear';
  openWindow({
    title: isNew ? (foot ? 'Novo calçado' : 'Nova peça de uniforme') : `Editar · ${it.label}`,
    body: `<div class="field"><label for="ci-l">Descrição</label><input class="input" id="ci-l" maxlength="80" value="${esc(it.label || '')}" placeholder="${foot ? 'Ex.: Bota composite antiestática' : 'Ex.: Camiseta vermelha · brigadista'}"></div>
      <div class="field"><label for="ci-s">Nome curto (aparece nas listas e etiquetas)</label><input class="input" id="ci-s" maxlength="40" value="${esc(it.short || '')}"></div>
      <div class="grid grid-2" style="gap:12px">
        <div class="field"><label for="ci-c">Código do item</label><input class="input num" id="ci-c" maxlength="20" value="${esc(it.code || '')}" placeholder="Ex.: 1000410021"><span class="hint">Com 10 dígitos, já vem preenchido na devolutiva SAP.</span></div>
        <div class="field"><label for="ci-p">Preço unitário (R$)</label><input class="input num" id="ci-p" inputmode="decimal" value="${it.price != null ? String(it.price).replace('.', ',') : ''}" placeholder="0,00"></div>
      </div>
      <div class="grid grid-2" style="gap:12px"><div class="field"><label for="ci-b">Marca</label><input class="input" id="ci-b" maxlength="40" value="${esc(it.brand || '')}"></div><div class="field"><label for="ci-dc">Descrição do contrato</label><input class="input" id="ci-dc" maxlength="200" value="${esc(it.desc || '')}"></div></div>
      <div class="field"><span class="label">Código SAP por ${foot ? 'número' : 'tamanho'}</span><div id="ci-codes"></div><span class="hint">Cada ${foot ? 'número' : 'tamanho'} tem o próprio código; ele vai no pedido, na devolutiva SAP e nas etiquetas. Só gestor, ADM e comprador veem.${foot ? ' Números sem código não aparecem para o colaborador.' : ''}</span></div>
      ${foot ? `<div class="field"><span class="label">Tipo</span><div class="segmented" id="ci-t">${[['sapato', 'Sapato'], ['bota', 'Bota']].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${(it.type || 'sapato') === k}">${l}</button>`).join('')}</div></div>
        <label class="flex" style="gap:8px;cursor:pointer"><input type="checkbox" id="ci-sp" ${it.special ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--tint)"><span>Calçado especial: exige foto do botton ou laudo, ou a declaração de laudo médico</span></label>
        <div class="field"><span class="label">Times que veem este calçado</span><div class="stack" style="gap:6px">${admins().map((a) => `<label class="flex" style="gap:8px;cursor:pointer"><input type="checkbox" data-team="${a.id}" ${(it.teams || []).includes(a.id) ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--tint)"><span>Time de ${esc(a.name)}</span></label>`).join('')}</div><span class="hint">Nenhum marcado = todos os colaboradores veem.</span></div>`
      : `<div class="grid grid-2" style="gap:12px"><div class="field"><label for="ci-z">Tamanhos</label><select class="input" id="ci-z">${['shirt', 'pants', 'none'].map((k) => `<option value="${k}" ${it.size === k ? 'selected' : ''}>${SIZE_KIND[k]}</option>`).join('')}</select><span class="hint">Usa o tamanho que o colaborador cadastrou no perfil.</span></div>
        <div class="field"><label for="ci-k">Cor</label><input class="input" type="color" id="ci-k" value="${esc(it.color || '#1F4FA3')}" style="height:44px;padding:4px"></div></div>
        <div class="field"><label for="ci-ac">Quem pode pedir</label><select class="input" id="ci-ac">${Object.entries(ACCESS_LABEL).map(([k, l]) => `<option value="${k}" ${(it.access || 'all') === k ? 'selected' : ''}>${l}</option>`).join('')}</select><span class="hint">Coordenadores: os ADMs e quem estiver marcado como coordenador(a) no cadastro.</span></div>
        <div class="field"><label for="ci-q">Quantidade padrão por colaborador na remessa</label><input class="input num" id="ci-q" inputmode="numeric" value="${it.kitQty || 0}"><span class="hint">Sugestão inicial na confirmação de quem ainda não informou as peças.</span></div>`}
      ${isNew ? '' : `<label class="flex" style="gap:8px;cursor:pointer"><span class="switch"><input type="checkbox" id="ci-a" ${it.active !== false ? 'checked' : ''}><span></span></span><span>Ativo (aparece para os colaboradores pedirem)</span></label>`}
      <div class="error-text" id="ci-e"></div>`,
    foot: `${isNew ? '' : `<button class="btn btn-danger" id="ci-del" style="margin-right:auto">${icon('trash')}Excluir</button>`}<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="ci-ok">Salvar</button>`,
    onMount(win, close) {
      let type = it.type || 'sapato';
      const codesHTML = () => { const z = $('#ci-z', win)?.value || it.size; const list = z === 'shirt' ? SHIRT_SIZES : z === 'pants' ? PANTS_SIZES : z === 'shoe' ? SHOE_SIZES : []; return list.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${list.map((k) => `<label class="flex" style="gap:6px"><b style="min-width:30px">${esc(k)}</b><input class="input num" data-code="${esc(k)}" maxlength="20" value="${esc(it.codes?.[k] || '')}" placeholder="—"></label>`).join('')}</div>` : '<p class="muted small" style="margin:0">Tamanho único: use o código do item acima.</p>'; };
      const cbox = $('#ci-codes', win); if (cbox) { cbox.innerHTML = codesHTML(); $('#ci-z', win)?.addEventListener('change', () => { cbox.innerHTML = codesHTML(); }); }
      $('#ci-t', win)?.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; type = b.dataset.v; $$('#ci-t [data-v]', win).forEach((x) => x.setAttribute('aria-pressed', x === b)); });
      $('#ci-ok', win).onclick = async () => {
        try {
          await act('saveCatalogItem', { id: it.id, kind: it.kind, label: $('#ci-l', win).value, short: $('#ci-s', win).value, code: $('#ci-c', win).value, price: $('#ci-p', win).value, type, special: $('#ci-sp', win)?.checked, size: $('#ci-z', win)?.value, color: $('#ci-k', win)?.value, kitQty: $('#ci-q', win)?.value, teams: foot ? $$('[data-team]', win).filter((x) => x.checked).map((x) => x.dataset.team) : undefined, brand: $('#ci-b', win).value, desc: $('#ci-dc', win).value, codes: cbox ? Object.fromEntries($$('[data-code]', win).map((x) => [x.dataset.code, x.value])) : undefined, access: $('#ci-ac', win)?.value, active: $('#ci-a', win) ? $('#ci-a', win).checked : true }, isNew ? 'Item criado' : 'Item salvo');
          close();
        } catch (e) { $('#ci-e', win).textContent = e.message; }
      };
      $('#ci-del', win)?.addEventListener('click', async () => {
        if (!(await confirmWindow({ title: 'Excluir item', message: `Excluir <b>${esc(it.label)}</b> do catálogo? Se o item já foi usado em pedidos, ele é arquivado e continua no histórico.`, confirmLabel: 'Excluir', danger: true }))) return;
        try { const r = await act('deleteCatalogItem', { id: it.id }); toast(r.archived ? 'Item arquivado (já usado em pedidos)' : 'Item excluído'); close(); } catch (e) { $('#ci-e', win).textContent = e.message; }
      });
    },
  });
}
function contractWindow() {
  const c = S.data.catalog?.contract || {};
  const d = (t) => (t ? new Date(t).toISOString().slice(0, 10) : '');
  openWindow({
    title: 'Contrato vigente',
    body: `<div class="field"><label for="ct-n">Número do contrato</label><input class="input num" id="ct-n" maxlength="40" value="${esc(c.number || '')}"></div>
      <div class="field"><label for="ct-s">Fornecedor</label><input class="input" id="ct-s" maxlength="80" value="${esc(c.supplier || '')}"></div>
      <div class="grid grid-2" style="gap:12px"><div class="field"><label for="ct-a">Início da vigência</label><input class="input" type="date" id="ct-a" value="${d(c.start)}"></div><div class="field"><label for="ct-b">Fim da vigência</label><input class="input" type="date" id="ct-b" value="${d(c.end)}"></div></div>
      <div class="field"><label for="ct-o">Observação</label><textarea class="input" id="ct-o" rows="2" maxlength="300">${esc(c.note || '')}</textarea></div>
      ${c.updatedAt ? `<p class="hint" style="margin:0">Alterado por ${esc(c.updatedByName)} em ${fmt.dt(c.updatedAt)}.</p>` : ''}
      <div class="error-text" id="ct-e"></div>`,
    foot: `<button class="btn" data-close>Cancelar</button><button class="btn btn-primary" id="ct-ok">Salvar</button>`,
    onMount(win, close) {
      const t = (id) => { const v = $(id, win).value; return v ? new Date(`${v}T12:00:00`).getTime() : null; };
      $('#ct-ok', win).onclick = async () => {
        try { await act('saveContract', { number: $('#ct-n', win).value, supplier: $('#ct-s', win).value, start: t('#ct-a'), end: t('#ct-b'), note: $('#ct-o', win).value }, 'Contrato salvo'); close(); } catch (e) { $('#ct-e', win).textContent = e.message; }
      };
    },
  });
}

// ---------- Análises: consumo, gastos e motivos ----------
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const REQUEST_REASONS = [
  ['Solado descolado, liso ou gasto', /sola|solad|descol|liso|escorreg/],
  ['Rasgo, furo ou costura', /rasg|furo|furad|costur|abriu/],
  ['Biqueira, cano ou estrutura', /biqueira|bico|cano|forro|palmilha|estrutura/],
  ['Desgaste ou desbotado pelo uso', /desgast|gast[oa]|desbot|velh|uso diario|muito uso/],
  ['Produto químico, óleo ou respingo', /quimic|resping|oleo|tinta|solvent/],
  ['Tamanho errado ou mudança de tamanho', /tamanho|apertad|larg|folgad|numero|mudei o n/],
  ['Dor, ferimento ou desconforto', /machuc|\bdor\b|doi|calo|bolha|ferid|desconfort/],
  ['Mudança de setor ou de função', /setor|funcao|brigad|coordena|revez|cargo/],
  ['Perda, extravio ou furto', /perd|extravi|roub|furt|sumiu/],
];
const DECLINE_REASONS = [
  ['Ainda em condição de uso / desgaste normal', /desgaste normal|ainda protege|condic|em bom estado|ainda serve/],
  ['Fotos insuficientes ou sem nitidez', /nitid|nao mostra|fotos? (insuf|ruim|escur)|mais proxim|nova foto/],
  ['Tamanho divergente do cadastro', /tamanho|numero|perfil|cadastro/],
  ['Dentro do prazo, aguardar a troca', /prazo|aguard/],
  ['Pedido duplicado ou recebido há pouco', /duplic|ja receb|recente|ha pouco/],
  ['Justificativa insuficiente', /justific|detalh|motivo/],
];
function classify(list, rules, text) {
  const cats = rules.map(([label, re]) => ({ label, re, list: [] }));
  const other = { label: 'Outros motivos', list: [] };
  list.forEach((r) => { const t = norm(text(r)); let hit = false; cats.forEach((c) => { if (c.re.test(t)) { c.list.push(r); hit = true; } }); if (!hit) other.list.push(r); });
  return [...cats, other].filter((c) => c.list.length).sort((a, b) => b.list.length - a.list.length);
}
function analytics(A) {
  const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - (A.months - 1));
  const months = Array.from({ length: A.months }, (_, i) => { const d = new Date(start); d.setMonth(d.getMonth() + i); return { start: d.getTime(), qtyFoot: 0, qtyUni: 0, spend: {} }; });
  const idx = (t) => { for (let i = months.length - 1; i >= 0; i--) if (t >= months[i].start) return i; return -1; };
  const totals = {};
  const delivered = S.data.requests.filter((r) => r.status === 'delivered' && r.deliveredAt >= start.getTime());
  delivered.forEach((r) => {
    const m = months[idx(r.deliveredAt)]; if (!m) return;
    (r.items || []).forEach((it) => {
      const k = itemKey(it); const q = it.qty || 1; const v = itemPrice(it) * q;
      if (it.piece === 'footwear') m.qtyFoot += q; else m.qtyUni += q;
      m.spend[k] = (m.spend[k] || 0) + v;
      const t = (totals[k] ||= { id: k, short: itemById(k)?.short || it.label || k, qty: 0, spend: 0, kind: it.piece === 'footwear' ? 'footwear' : 'uniform' }); t.qty += q; t.spend += v;
    });
  });
  const top = Object.values(totals).sort((a, b) => b.qty - a.qty);
  const itemIds = [...new Set([...ALL_ITEMS.filter((x) => x.active !== false).map((x) => x.id), ...Object.keys(totals)])].filter((id) => totals[id]);
  let setIds = A.set && A.set.length ? A.set.filter((id) => itemIds.includes(id)) : itemIds;
  if (!setIds.length) setIds = itemIds;
  const requests = S.data.requests.filter((r) => r.createdAt >= start.getTime() && r.source !== 'manual');
  const declined = requests.filter((r) => r.status === 'declined' || (r.decisionNote && (r.declinedBy || r.buyerDecision === 'decline')));
  return {
    months, totals, top, itemIds, setIds, requests, declined,
    spendTotal: top.reduce((a, x) => a + x.spend, 0), qtyTotal: top.reduce((a, x) => a + x.qty, 0), qtyFootTotal: top.filter((x) => x.kind === 'footwear').reduce((a, x) => a + x.qty, 0),
    reqCats: classify(requests, REQUEST_REASONS, (r) => r.justification), decCats: classify(declined, DECLINE_REASONS, (r) => r.decisionNote || r.buyerNote),
  };
}
function printAnalytics() {
  const A = S.an || { months: 12 }; const R = analytics(A);
  const setIds = R.setIds;
  const contract = S.data.catalog?.contract || {};
  const cats = (list, label) => `<table class="dt"><colgroup><col style="width:60mm"><col style="width:22mm"><col></colgroup><thead><tr><th>Motivo</th><th class="r">${label}</th><th>Exemplos (código · colaborador)</th></tr></thead><tbody>${list.length ? list.map((c) => `<tr><td>${esc(c.label)}</td><td class="r"><b>${c.list.length}</b></td><td class="small-t">${c.list.slice(0, 6).map((r) => `${esc(r.code)} · ${esc(r.userName)}`).join('; ')}</td></tr>`).join('') : '<tr><td colspan="3" class="muted-t">Nada no período.</td></tr>'}</tbody></table>`;
  printDoc(`${docHead(`Análises de consumo · últimos ${A.months} meses`, [contract.number ? `contrato nº ${esc(contract.number)}` : '', contract.supplier ? esc(contract.supplier) : '', 'preços atuais do catálogo'], [
      { l: 'Gasto no período', v: fmt.money(R.spendTotal), e: `${A.months} meses`, hl: true },
      { l: 'Média mensal', v: fmt.money(R.spendTotal / A.months), e: 'gasto por mês' },
      { l: 'Itens entregues', v: fmt.n(R.qtyTotal), e: `${fmt.n(R.qtyFootTotal)} calçados` },
      { l: 'Pedidos', v: R.requests.length, e: 'feitos no período' },
      { l: 'Recusas', v: R.declined.length, e: R.requests.length ? `${Math.round((R.declined.length / R.requests.length) * 100)}% dos pedidos` : '' },
    ])}
    <h2>Itens com maior saída e gasto</h2><table class="dt"><colgroup><col style="width:8mm"><col><col style="width:34mm"><col style="width:20mm"><col style="width:28mm"><col style="width:30mm"><col style="width:42mm"></colgroup><thead><tr><th class="c">#</th><th>Item</th><th>Código</th><th class="r">Qtd.</th><th class="r">Preço atual</th><th class="r">Gasto</th><th>% do gasto</th></tr></thead><tbody>${R.top.map((x, i) => { const pc = R.spendTotal ? x.spend / R.spendTotal : 0; return `<tr><td class="c muted-t">${i + 1}</td><td>${esc(x.short)}</td><td class="mono">${(() => { const it = itemById(x.id); return it?.code ? esc(it.code) : Object.keys(it?.codes || {}).length ? '<span class="muted-t">um por tamanho</span>' : '—'; })()}</td><td class="r"><b>${fmt.n(x.qty)}</b></td><td class="r">${fmt.money(itemById(x.id)?.price)}</td><td class="r">${fmt.money(x.spend)}</td><td><span class="bar-t"><i style="width:${Math.round(pc * 100)}%"></i></span>${R.spendTotal ? fmt.pct(pc) : ''}</td></tr>`; }).join('')}</tbody>
      <tfoot><tr><td></td><td>Total</td><td></td><td class="r">${fmt.n(R.qtyTotal)}</td><td></td><td class="r">${fmt.money(R.spendTotal)}</td><td>100%</td></tr></tfoot></table>
    <h2>Gasto mensal${setIds.length !== R.itemIds.length ? '<span>conjunto selecionado</span>' : ''}</h2><table class="dt${setIds.length > 6 ? ' dense' : ''}"><thead><tr><th>Mês</th><th class="r">Calçados</th><th class="r">Uniformes</th>${setIds.map((id) => `<th class="r">${esc(itemById(id)?.short || id)}</th>`).join('')}<th class="r">Total</th></tr></thead><tbody>
      ${R.months.map((m) => `<tr><td>${new Date(m.start).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })}</td><td class="r">${m.qtyFoot || '—'}</td><td class="r">${m.qtyUni || '—'}</td>${setIds.map((id) => `<td class="r">${m.spend[id] ? fmt.money(m.spend[id]) : '<span class="muted-t">—</span>'}</td>`).join('')}<td class="r"><b>${fmt.money(setIds.reduce((a, id) => a + (m.spend[id] || 0), 0))}</b></td></tr>`).join('')}</tbody></table>
    <h2>Justificativas mais comuns</h2>${cats(R.reqCats, 'Pedidos')}
    <h2>Motivos de recusa mais comuns</h2>${cats(R.decCats, 'Recusas')}`, 'landscape');
}

// ---------- Volume e custo das solicitações (só gestor, ADM e comprador) ----------
// Volume: todas as solicitações feitas no app, por tipo de EPI. Custo: preço gravado no pedido × quantidade;
// pedidos recusados ou cancelados aparecem, mas não entram no custo. Retiradas anteriores importadas ficam de fora.
function printCosts() {
  if (!(isStaff() || isBuyer())) return;
  const NO_COST = ['declined', 'cancelled'];
  const reqs = S.data.requests.filter((r) => r.source !== 'manual');
  if (!reqs.length) { toast('Ainda não há solicitações para este documento.', 'info'); return; }
  const lineValue = (i) => itemPrice(i) * (i.qty || 1);
  const reqValue = (r) => (r.items || []).reduce((a, i) => a + lineValue(i), 0);
  const counts = (r) => !NO_COST.includes(r.status);
  const label = (i) => itemById(itemKey(i))?.short || i.label || itemKey(i);
  // volume por tipo de EPI
  const types = new Map();
  reqs.forEach((r) => (r.items || []).forEach((i) => {
    const k = itemKey(i);
    const t = types.get(k) || { label: label(i), kind: i.piece === 'footwear' ? 'Calçado' : 'Uniforme', reqs: new Set(), qty: 0, qtyValid: 0, cost: 0 };
    t.reqs.add(r.id); t.qty += i.qty || 1;
    if (counts(r)) { t.qtyValid += i.qty || 1; t.cost += lineValue(i); }
    types.set(k, t);
  }));
  const typeRows = [...types.values()].sort((a, b) => a.kind.localeCompare(b.kind) || b.qty - a.qty);
  const totalCost = typeRows.reduce((a, t) => a + t.cost, 0);
  const totalQty = typeRows.reduce((a, t) => a + t.qty, 0);
  const valid = reqs.filter(counts);
  // custo por colaborador
  const people = new Map();
  reqs.forEach((r) => { const p = people.get(r.userId) || { name: r.userName, matricula: r.matricula, adm: r.teamName || '', list: [], cost: 0 }; p.list.push(r); if (counts(r)) p.cost += reqValue(r); people.set(r.userId, p); });
  const personList = [...people.values()].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'));
  personList.forEach((p) => p.list.sort((a, b) => a.createdAt - b.createdAt));
  const from = Math.min(...reqs.map((r) => r.createdAt)), to = Math.max(...reqs.map((r) => r.createdAt));
  const scope = isAdmin() ? `time de ${esc(S.data.user.name)}` : 'todos os times';
  const itemsCell = (r) => (r.items || []).map((i) => `${i.qty || 1}× ${esc(label(i))} <b>${esc(i.piece === 'footwear' ? `nº ${sizeLabel(i.size, i.sizeNote)}` : sizeLabel(i.size, i.sizeNote))}</b>${(r.items || []).length > 1 ? ` <span class="muted-t">${fmt.money(lineValue(i))}</span>` : ''}`).join('<br>');
  const pct = (v) => (totalCost ? fmt.pct(v / totalCost) : '—');
  printDoc(`${docHead('Volume e custo das solicitações', [scope, `${fmt.dateY(from)} a ${fmt.dateY(to)}`, 'preço gravado em cada pedido'], [
      { l: 'Custo total', v: fmt.money(totalCost), e: `${valid.length} solicitação(ões) válidas`, hl: true },
      { l: 'Solicitações', v: fmt.n(reqs.length), e: `${reqs.length - valid.length} recusada(s) ou cancelada(s)` },
      { l: 'Peças solicitadas', v: fmt.n(totalQty), e: `${typeRows.length} tipo(s) de EPI` },
      { l: 'Colaboradores', v: fmt.n(personList.length), e: 'com solicitação' },
      { l: 'Custo médio', v: fmt.money(personList.length ? totalCost / personList.length : 0), e: 'por colaborador' },
    ])}
    <h2>Volume por tipo de EPI</h2><table class="dt"><colgroup><col><col style="width:22mm"><col style="width:24mm"><col style="width:22mm"><col style="width:26mm"><col style="width:28mm"><col style="width:18mm"></colgroup>
      <thead><tr><th>Item</th><th>Tipo</th><th class="r">Solicitações</th><th class="r">Peças</th><th class="r">Peças válidas</th><th class="r">Custo</th><th class="r">%</th></tr></thead><tbody>
      ${typeRows.map((t) => `<tr><td><b>${esc(t.label)}</b></td><td>${t.kind}</td><td class="r">${fmt.n(t.reqs.size)}</td><td class="r">${fmt.n(t.qty)}</td><td class="r">${fmt.n(t.qtyValid)}</td><td class="r"><b>${fmt.money(t.cost)}</b></td><td class="r">${pct(t.cost)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>Total</td><td></td><td class="r">${fmt.n(reqs.length)}</td><td class="r">${fmt.n(totalQty)}</td><td class="r">${fmt.n(typeRows.reduce((a, t) => a + t.qtyValid, 0))}</td><td class="r">${fmt.money(totalCost)}</td><td class="r">100%</td></tr></tfoot></table>
    <h2>Custo por colaborador<span>${personList.length} colaborador(es) · em ordem alfabética</span></h2>
    ${personList.map((p) => `<section class="doc-block"><div class="blk-head"><b>${esc(p.name || '—')}</b><span class="mono">${esc(p.matricula || '')}</span><span>${p.adm ? `ADM ${esc(p.adm)} · ` : ''}${p.list.length} solicitação(ões) · total ${fmt.money(p.cost)}</span></div>
      <table class="dt dense"><colgroup><col style="width:30mm"><col><col style="width:30mm"><col style="width:26mm"></colgroup>
        <thead><tr><th>Pedido</th><th>Itens e tamanhos</th><th>Situação</th><th class="r">Custo</th></tr></thead><tbody>
        ${p.list.map((r) => `<tr class="${counts(r) ? '' : 'zero'}"><td><b class="mono">${esc(r.code)}</b><span class="sub-t">${fmt.dateY(r.createdAt)}</span>${r.extraordinary ? '<span class="tag-t warn">extraordinário</span>' : ''}</td><td>${itemsCell(r)}</td><td>${docStatus(r.status)}</td><td class="r">${counts(r) ? `<b>${fmt.money(reqValue(r))}</b>` : `<span class="muted-t">${fmt.money(reqValue(r))}</span><span class="sub-t">fora do custo</span>`}</td></tr>`).join('')}</tbody></table></section>`).join('')}
    <div class="doc-total"><span>Custo total das solicitações</span><b>${fmt.money(totalCost)}</b><em>Recusadas e canceladas aparecem na relação, mas não entram no custo. Retiradas anteriores importadas não são solicitações e ficam de fora.</em></div>`, 'portrait');
}

boot().catch((e) => { console.error(e); app.innerHTML = `<div class="boot"><div class="empty">${icon('alert')}<b>Não foi possível iniciar</b><span>${esc(e.message)}</span></div></div>`; });
