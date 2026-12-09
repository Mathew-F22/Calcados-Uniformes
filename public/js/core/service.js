// Regras de negócio do sistema de Calçados e Uniformes (compartilhadas entre o modo Firebase e a demonstração).
// O repositório é injetado: { all(col), get(col,id), put(col,doc), del(col,id) } — síncrono.

export const DAY = 86400000;

// ---------- Catálogo ----------
// Catálogo padrão (o gestor e o comprador editam em Catálogo; fica em settings/catalog)
export const DEFAULT_CATALOG = {
  items: [
    // special: de amarrar ou com cadarço, exige laudo médico · teams: só os colaboradores desses ADMs veem (antiestático: time da Camila Nassar)
    // calçados do contrato 2026/2027 (filial 016): código SAP por número, marca e preço. O colaborador vê só o nome e escolhe modelo e número
    { id: 'bota_estival', kind: 'footwear', label: 'Bota de couro com cadarço', short: 'Bota cadarço', type: 'bota', size: 'shoe', special: true, brand: 'ESTIVAL', desc: 'BOTA COURO BIC COMPOSITE C/CADARCO S.PU BIDENSIDADE PRETO WO10033S1 (nº 33, sem código SAP no contrato) · BIC PLAST WO10031S1 (nº 34 a 46)', extraSizes: ['33'], codes: { 34: '5110021233', 35: '5110021225', 36: '5110021226', 37: '5110021227', 38: '5110021228', 39: '5110021229', 40: '5110021230', 41: '5110021231', 42: '5110021232', 43: '5110021215', 44: '5110021216', 45: '5110021217', 46: '5110021218' }, code: '', price: 177.75, active: true },
    { id: 'botina_amarrar', kind: 'footwear', label: 'Botina de amarrar bico composite (nº 33)', short: 'Botina amarrar nº 33', type: 'bota', size: 'shoe', special: true, brand: 'CONFORTO', desc: 'BOTINA AMARRAR B/COMP 33 CA42553', codes: { 33: '5110021224' }, code: '', price: 214.11, active: true },
    { id: 'botina_elastico', kind: 'footwear', label: 'Botina de couro com elástico bico composite', short: 'Botina elástico', type: 'bota', size: 'shoe', brand: 'CONFORTO', desc: 'BOTINA COU.ELAS. BIQ.COMPOSITE BV52505 - BV52405', codes: { 34: '5110000623', 35: '5110000624', 36: '5110000625', 37: '5110000626', 38: '5110000628', 39: '5110000629', 40: '5110000630', 41: '5110000631', 42: '5110000632', 43: '5110000633', 44: '5110000634', 45: '5110000635', 46: '5110000636' }, code: '', price: 132.81, active: true },
    { id: 'sapato_cadarco', kind: 'footwear', label: 'Sapato de couro com cadarço bico PVC', short: 'Sapato cadarço', type: 'sapato', size: 'shoe', special: true, brand: 'ESTIVAL', desc: 'SAPATO COU.CAD.BIQ.PVC S.PU BIDENSIDADE PRETO WO10041S1', codes: { 33: '5110021379', 34: '5110021388', 35: '5110021380', 36: '5110021381', 37: '5110021382', 38: '5110021383', 39: '5110021384', 40: '5110021385', 41: '5110021386', 42: '5110021387', 43: '5110021375', 44: '5110021376', 45: '5110021377', 46: '5110021378' }, code: '', price: 189.4, active: true },
    { id: 'sapato_antiestatico', kind: 'footwear', label: 'Sapato de couro com elástico bico composite antiestático', short: 'Sapato antiestático', type: 'sapato', size: 'shoe', teams: ['cc0c2c277d0823cdb421'], brand: 'CONFORTO', desc: 'SAPATO COU.ELAS. BIQ. COMPOSITE S.PU BIDENSIDADE ANTIESTATICO SV62575', codes: { 34: '5110000638', 35: '5110000639', 36: '5110000640', 37: '5110000641', 38: '5110000642', 39: '5110000643', 40: '5110000644', 41: '5110000645', 42: '5110000646', 43: '5110000647', 44: '5110000648', 45: '5110000649', 46: '5110000650' }, code: '', price: 164.25, active: true },
    { id: 'sapato_elastico_33', kind: 'footwear', label: 'Sapato de couro com elástico bico plástico (nº 33)', short: 'Sapato elástico nº 33', type: 'sapato', size: 'shoe', brand: 'CONFORTO', desc: 'SAPATO COU.ELAS.BIQ.PLAST. 33 S.PU BIDENSIDADE SV62502', codes: { 33: '5110000565' }, code: '', price: 106.46, active: true },
    { id: 'sapato_vaqueta', kind: 'footwear', label: 'Sapato de vaqueta com elástico bico composite', short: 'Sapato vaqueta', type: 'sapato', size: 'shoe', brand: 'CONFORTO', desc: 'SAPATO COU.VAQUETA ELAS. BIQ. COMPOSITE S.PU BIDENSIDADE SV62505 - SV62405', codes: { 34: '5110000610', 35: '5110000611', 36: '5110000612', 37: '5110000613', 38: '5110000614', 39: '5110000615', 40: '5110000616', 41: '5110000617', 42: '5110000618', 43: '5110000619', 44: '5110000620', 45: '5110000621', 46: '5110000622' }, code: '', price: 119.63, active: true },
    // uniformes: código SAP por tamanho (lista de códigos SAP de 2026). access: all = todos · coord = só coordenadores · off = cadastrado, não liberado
    { id: 'camiseta_pcd', kind: 'uniform', label: 'Camiseta azul operador PCD', short: 'Camiseta azul PCD', size: 'shirt', color: '#1F4FA3', codes: { P: '5110000768', M: '5110000767', G: '5110000765', GG: '5110000766', XG: '5110003641', EG: '5110003642' }, code: '', price: 21.54, kitQty: 0, access: 'all', active: true },
    { id: 'camiseta', kind: 'uniform', label: 'Camiseta azul operador AL', short: 'Camiseta azul AL', size: 'shirt', color: '#2A5CB8', codes: { PP: '5110003764', P: '5110000027', M: '5110000028', G: '5110000751', GG: '5110000752', XG: '5110000753', EG: '5110003693' }, code: '', price: 19.38, kitQty: 3, access: 'all', active: true },
    { id: 'camiseta_coordenador', kind: 'uniform', label: 'Polo laranja coordenador', short: 'Polo laranja coordenador', size: 'shirt', color: '#EF6C00', codes: { P: '5110000758', M: '5110000757', G: '5110000755', GG: '5110000756', XG: '5110000759', EG: '5110003639' }, code: '', price: 29.39, access: 'coord', active: true },
    { id: 'camiseta_brigadista', kind: 'uniform', label: 'Camiseta vermelha brigada', short: 'Camiseta vermelha brigada', size: 'shirt', color: '#C62828', codes: { P: '5110000741', M: '5110000742', G: '5110000743', GG: '5110000744', XG: '5110000745', EG: '5110003631' }, code: '', price: 26.35, access: 'off', active: true },
    { id: 'jaqueta_coordenador', kind: 'uniform', label: 'Jaqueta laranja coordenador', short: 'Jaqueta laranja coordenador', size: 'shirt', color: '#E65100', codes: { XP: '5110003765', PP: '5110000986', P: '5110000961', M: '5110000962', G: '5110000963', GG: '5110000964', XG: '5110003721', EG: '5110000960' }, code: '', price: 100.27, access: 'off', active: true },
    { id: 'jaqueta_brigada', kind: 'uniform', label: 'Jaqueta vermelha brigada', short: 'Jaqueta vermelha brigada', size: 'shirt', color: '#B71C1C', codes: { XP: '5110003769', PP: '5110000990', P: '5110000854', M: '5110000855', G: '5110000856', GG: '5110000857', XG: '5110000858', EG: '5110000853' }, code: '', price: 104.41, access: 'off', active: true },
    { id: 'calca', kind: 'uniform', label: 'Calça jeans', short: 'Calça jeans', size: 'pants', color: '#37474F', codes: { 34: '5110000724', 36: '5110000729', 38: '5110000730', 40: '5110000731', 42: '5110000732', 44: '5110000733', 46: '5110000734', 48: '5110000735', 50: '5110000736', 52: '5110000737', 54: '5110000738', 56: '5110000739', 58: '5110000740' }, code: '', price: 44.09, kitQty: 2, access: 'all', active: true },
  ],
  contract: { number: '', supplier: '', start: null, end: null, note: '' },
};
export const SIZE_KIND = { shoe: 'Calçado (nº)', shirt: 'Camiseta (XP a EG)', pants: 'Calça (34 a 60)', none: 'Tamanho único' };
// listas vivas: o conteúdo muda quando o catálogo é carregado (os módulos que importam veem a mudança)
export const ALL_ITEMS = [];
export const FOOTWEAR = [];
export const UNIFORMS = [];
export const PIECES = { footwear: 'Calçado' };
export function applyCatalog(cat) {
  const items = (cat?.items?.length ? cat.items : DEFAULT_CATALOG.items).map((x) => ({ ...x }));
  ALL_ITEMS.splice(0, ALL_ITEMS.length, ...items);
  FOOTWEAR.splice(0, FOOTWEAR.length, ...items.filter((x) => x.kind === 'footwear' && x.active !== false));
  UNIFORMS.splice(0, UNIFORMS.length, ...items.filter((x) => x.kind === 'uniform' && x.active !== false));
  Object.keys(PIECES).forEach((k) => k !== 'footwear' && delete PIECES[k]);
  items.filter((x) => x.kind === 'uniform').forEach((x) => (PIECES[x.id] = x.short || x.label));
}
applyCatalog(DEFAULT_CATALOG);
// código do item no tamanho da pessoa (uniformes têm um código SAP por tamanho)
export const codeFor = (it, size) => (it && ((size && it.codes?.[String(size)]) || it.code)) || '';
// o item tem este número/tamanho? (itens com código por tamanho só têm os tamanhos com código, mais os extras sem código)
export const hasSize = (it, size) => !it?.codes || !Object.keys(it.codes).length || !!it.codes[String(size)] || (it.extraSizes || []).includes(String(size));
// calçados que a pessoa vê: os sem restrição de time e os liberados para o time (ADM responsável) dela
export const footwearFor = (u) => FOOTWEAR.filter((m) => !m.teams?.length || m.teams.includes(u?.ownerId));
export const ACCESS_LABEL = { all: 'Liberado para todos', coord: 'Só coordenadores', off: 'Cadastrado, não liberado' };
export const isCoordinator = (u) => !!u && (u.role === 'admin' || u.coordinator === true);
// peças de uniforme que a pessoa pode pedir (liberadas para todos ou, as de coordenação, para coordenadores)
export function uniformsFor(u) {
  return UNIFORMS.filter((it) => {
    const access = it.access || 'all';
    if (access === 'off' || (access === 'coord' && !isCoordinator(u))) return false;
    return true;
  });
}
export const itemById = (id) => ALL_ITEMS.find((f) => f.id === id) || null;
export const footwearById = (id) => ALL_ITEMS.find((f) => f.id === id && f.kind === 'footwear') || null;
// preço de uma linha de pedido: o preço gravado no pedido, ou o preço atual do catálogo
export const itemPrice = (it) => (typeof it.unitPrice === 'number' ? it.unitPrice : itemById(it.piece === 'footwear' ? it.model : it.piece)?.price || 0);
// peças de uniforme de cada colaborador na remessa: as da última confirmação, ou a quantidade padrão do catálogo
export function defaultKit(u) {
  const prev = u?.uniformKit || null;
  const out = {};
  uniformsFor(u).forEach((it) => { const q = prev ? Number(prev[it.id] || 0) : Number(it.kitQty || 0); if (q > 0) out[it.id] = q; });
  return out;
}
// Relatório da remessa: total por peça e tamanho, com código, pessoas, preço e valor (congelado quando a campanha fecha)
export function shipmentReport(c, confirmations) {
  if (c?.report) return c.report;
  const confs = (confirmations || []).filter((x) => x.campaignId === c.id);
  const map = new Map();
  confs.forEach((x) => Object.entries(x.kit || {}).forEach(([id, q]) => {
    q = Number(q) || 0; if (!q) return;
    const it = itemById(id) || { id, label: id, short: id, size: 'none', price: 0, code: '' };
    const size = it.size === 'none' ? 'Único' : (x.sizes?.[it.size] === SPECIAL ? `Especial${x.sizes?.[`${it.size}Note`] ? ` (${x.sizes[`${it.size}Note`]})` : ''}` : x.sizes?.[it.size] || 'Sem tamanho');
    const row = map.get(id) || { itemId: id, label: it.label, short: it.short || it.label, code: it.code || '', unitPrice: it.price || 0, sizeKind: it.size, qty: 0, people: 0, sizes: {} };
    row.qty += q; row.people += 1;
    const sz = (row.sizes[size] ||= { size, qty: 0, people: 0, code: codeFor(it, x.sizes?.[it.size]) }); sz.qty += q; sz.people += 1;
    map.set(id, row);
  }));
  const order = { shirt: SHIRT_SIZES, pants: PANTS_SIZES };
  const items = [...map.values()].map((r) => ({ ...r, value: Math.round(r.qty * r.unitPrice * 100) / 100, sizes: Object.values(r.sizes).sort((a, b) => { const o = order[r.sizeKind] || []; const ia = o.indexOf(a.size), ib = o.indexOf(b.size); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.size.localeCompare(b.size); }) }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return { items, signed: confs.length, totalQty: items.reduce((a, x) => a + x.qty, 0), totalValue: Math.round(items.reduce((a, x) => a + x.value, 0) * 100) / 100, frozen: false };
}
export const itemKey = (it) => (it.piece === 'footwear' ? it.model : it.piece);
export const SPECIAL = 'ESP';
export const SHOE_SIZES = Array.from({ length: 16 }, (_, i) => String(33 + i)); // 33 a 48
export const SHIRT_SIZES = ['XP', 'PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG', 'EG'];
export const PANTS_SIZES = ['34', ...Array.from({ length: 13 }, (_, i) => String(36 + i * 2))]; // 34 a 60
export const sizeLabel = (v, note) => (!v ? '—' : v === SPECIAL ? `Especial${note ? ` (${note})` : ''}` : v);

export const DECLARATION_TEXT =
  'Declaro, para fins de controle de Equipamentos de Proteção Individual, que possuo laudo médico com a indicação de uso de calçado de segurança especial e que esse documento já foi apresentado à Segurança do Trabalho (SESMT) desta unidade. ' +
  'Estou ciente de que a Segurança do Trabalho pode pedir o laudo novamente a qualquer momento, de que esta declaração fica registrada com meu nome, matrícula, data e hora, e de que uma declaração falsa está sujeita às medidas previstas no Código de Conduta da empresa.';

// Termos assinados na confirmação de dados para a remessa de uniformes (versão registrada em cada assinatura)
export const TERMS_VERSION = 2;
export const TERM_LOCK_TITLE = 'Termo de ciência · confirmação de tamanhos para a remessa de uniformes';
export const TERM_LOCK_TEXT = [
  'Declaro que conferi pessoalmente os tamanhos de camiseta e calça registrados neste cadastro e que eles correspondem às medidas que uso no trabalho. Estou ciente e de acordo com o seguinte:',
  '1. Esta confirmação é a base do pedido de compra da remessa de uniformes indicada acima. As peças serão compradas, separadas e entregues exatamente nos tamanhos aqui confirmados.',
  '2. Depois de confirmar, não poderei solicitar troca de tamanho, troca de peça nem novo uniforme referente a esta remessa, salvo defeito de fabricação constatado no ato da entrega ou alteração justificada e autorizada pela gestão de EPI.',
  '3. Uma divergência causada por informação incorreta prestada por mim não gera direito a reposição antecipada. O próximo pedido segue o calendário normal de remessas.',
  '4. As peças recebidas são de uso exclusivo no trabalho, e a guarda e a conservação ficam sob minha responsabilidade, conforme as normas internas da empresa e, no caso dos EPIs, a NR-6.',
];
export const TERM_DATA_TITLE = 'Declaração de veracidade e exatidão dos dados';
export const TERM_DATA_TEXT = [
  'Declaro, para todos os fins, que as informações apresentadas neste cadastro (nome, matrícula, linha, turno, time e tamanhos de uniforme) são verdadeiras, completas e foram prestadas de forma clara e inequívoca, sem rasuras, abreviações ambíguas ou margem para outra interpretação.',
  'Reconheço que esta declaração, assinada eletronicamente, fica registrada com a data, a hora, o nome de quem coletou os dados e a minha assinatura, que vale como documento assinado para fins de controle interno e que pode ser apresentada em auditorias de Segurança do Trabalho e de Compras.',
];

export const STATUS = {
  pending_adm: 'Aguardando ADM', buyer: 'Com o comprador', approved: 'Aprovado · aguardando SAP', ordered: 'Pedido SAP emitido',
  ready: 'Disponível p/ retirada', delivered: 'Retirado', declined: 'Recusado', appeal: 'Recurso em análise', cancelled: 'Cancelado',
};
export const OPEN_STATUSES = ['pending_adm', 'buyer', 'approved', 'ordered', 'ready', 'appeal'];
export const ROLES = ['manager', 'admin', 'buyer', 'requester'];
export const ROLE_LABEL = { manager: 'Gestor', admin: 'ADM', buyer: 'Comprador', requester: 'Colaborador' };
export const SHIFTS = ['1º Turno', '2º Turno', '3º Turno', 'Administrativo'];
export const MANAGERS_INBOX = 'role:manager';
export const BUYERS_INBOX = 'role:buyer';
export const DEFAULT_SETTINGS = {
  footwearIntervalMonths: 6, maxPhotos: 4, maxQtyPerPiece: 3, maxShirtsPerRequest: 3, maxPantsPerRequest: 2, slaAdmDays: 2, slaBuyerDays: 3, slaSapDays: 5,
  plantName: 'Planta Curitiba', appealsAllowed: 1, uniformShipmentDays: 90,
};

export class AppError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const enc = new TextEncoder();
const b64 = (buf) => { let s = ''; new Uint8Array(buf).forEach((c) => (s += String.fromCharCode(c))); return btoa(s); };
export function randomId(bytes = 12) {
  const a = new Uint8Array(bytes); crypto.getRandomValues(a);
  return Array.from(a, (x) => x.toString(16).padStart(2, '0')).join('');
}
async function hashPassword(password, salt = randomId(16), iterations = 120000) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations }, key, 256);
  return `pbkdf2$${iterations}$${salt}$${b64(bits)}`;
}
async function verifyPassword(password, stored) {
  if (!stored) return false;
  const [, it, salt, hash] = stored.split('$');
  return (await hashPassword(password, salt, Number(it))).split('$')[3] === hash;
}
export function tempPassword() {
  const words = ['bota', 'sapato', 'linha', 'turno', 'posto', 'malha', 'gola', 'passo'];
  const a = new Uint32Array(2); crypto.getRandomValues(a);
  return `${words[a[0] % words.length]}${String(1000 + (a[1] % 9000))}`;
}
// senha padrão do cadastro em lote: matrícula + iniciais do nome em maiúsculas, sem da/de/do/das/dos/e (João da Silva, 12345 -> 12345JS)
const NAME_PARTICLES = ['da', 'de', 'do', 'das', 'dos', 'e'];
// ---------- Código do pedido ----------
// Bloco 1: natureza (SC comum · SE extraordinária) + item + função/tipo + tamanho
//   CJ calça jeans (sem função) · CM camiseta · CP polo · JQ jaqueta · KT kit calça+camiseta (função + calça + camiseta)
//   função das peças superiores: OP operador · PD PCD · CD coordenador · BG brigadista
//   BT bota · SP sapato + tipo AE antiestático · CM comum · ES especial + numeração
// Bloco 2: L<linha>T<time>.<iniciais solicitante+favorecido><DDMMAA>.<HHMM> · Bloco 3: sequencial de 5 dígitos
// Ex.: SCBTAE41-L1T2.MFCL091226.1702-00001 (os tamanhos seguem os do app: PP, P, M, G, GG, XG, EG)
const plain = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const topFn = (it) => { const t = plain(`${it?.id || ''} ${it?.label || ''}`).toLowerCase(); return /brigad/.test(t) ? 'BG' : /coordena/.test(t) ? 'CD' : /pcd/.test(t) ? 'PD' : 'OP'; };
const topKind = (it) => { const t = plain(`${it?.id || ''} ${it?.label || ''}`).toLowerCase(); return /jaqueta/.test(t) ? 'JQ' : /polo/.test(t) ? 'CP' : 'CM'; };
const codeSize = (v) => (!v ? 'X' : v === SPECIAL ? 'ESP' : plain(v).toUpperCase().replace(/[^A-Z0-9]/g, ''));
export function itemCodeBlock(r) {
  const items = r.items || [];
  const nat = r.extraordinary ? 'SE' : 'SC';
  const foot = items.find((i) => i.piece === 'footwear');
  if (foot) {
    const m = itemById(foot.model) || {};
    const kind = m.type === 'bota' || /bot/i.test(plain(foot.label)) ? 'BT' : 'SP';
    const tp = /antiest/i.test(plain(`${m.id || foot.model} ${m.label || foot.label}`)) ? 'AE' : m.special ? 'ES' : 'CM';
    return `${nat}${kind}${tp}${codeSize(foot.size)}`;
  }
  const pants = items.find((i) => itemById(i.piece)?.size === 'pants');
  const top = items.find((i) => itemById(i.piece)?.size === 'shirt');
  if (pants && top) return `${nat}KT${topFn(itemById(top.piece))}${codeSize(pants.size)}${codeSize(top.size)}`;
  if (top) { const it = itemById(top.piece); return `${nat}${topKind(it)}${topFn(it)}${codeSize(top.size)}`; }
  if (pants) return `${nat}CJ${codeSize(pants.size)}`;
  return `${nat}XX`;
}
// linha/time: o número quando houver (Linha 1 → 1); senão as iniciais (Montagem A → MA) ou as 2 primeiras letras
const shortTag = (v) => { const t = plain(v).toUpperCase(); const d = t.match(/\d+/); if (d) return d[0]; const w = t.split(/[^A-Z]+/).filter((x) => x && !NAME_PARTICLES.includes(x.toLowerCase())); return w.length > 1 ? w.map((x) => x[0]).join('').slice(0, 3) : (w[0] || '0').slice(0, 2); };
const nameInitials = (n) => { const w = plain(n).split(/\s+/).map((x) => x.replace(/[^A-Za-z]/g, '')).filter((x) => x && !NAME_PARTICLES.includes(x.toLowerCase())); return w.length ? `${w[0][0]}${w.length > 1 ? w[w.length - 1][0] : ''}`.toUpperCase() : 'XX'; };
const p2 = (n) => String(n).padStart(2, '0');
export function requestCode(r, actor, target, at, seq) {
  const d = new Date(at);
  const where = `L${shortTag(target.sector)}T${shortTag(target.workTeam)}`;
  const who = `${nameInitials(actor?.name || target.name)}${nameInitials(target.name)}`;
  return `${itemCodeBlock(r)}-${where}.${who}${p2(d.getDate())}${p2(d.getMonth() + 1)}${String(d.getFullYear()).slice(-2)}.${p2(d.getHours())}${p2(d.getMinutes())}-${String(seq).padStart(5, '0')}`;
}
// Código do produto (SKU do catálogo) de cada item do pedido
export const productCodes = (r) => [...new Set((r.items || []).map((i) => i.itemCode || codeFor(itemById(i.piece === 'footwear' ? i.model : i.piece), i.size)).filter(Boolean))];
export const productCodeText = (r) => productCodes(r).join(', ');

// o que o reboot apaga (nunca users, settings, logins, members)
export const REBOOT_COLLECTIONS = ['requests', 'photos', 'notifications', 'audit', 'sizeChanges', 'shipments', 'campaigns', 'confirmations'];
export function initialsPassword(matricula, name) {
  const ini = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).map((w) => w.replace(/[^A-Za-z]/g, '')).filter((w) => w && !NAME_PARTICLES.includes(w.toLowerCase())).map((w) => w[0].toUpperCase()).join('');
  return `${String(matricula || '').trim()}${ini}`;
}
export function validatePassword(p) {
  if (!p || p.length < 6) throw new AppError('A senha precisa ter pelo menos 6 caracteres.');
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) throw new AppError('Use letras e números na senha.');
}
const fmtD = (t) => new Date(t).toLocaleDateString('pt-BR');
const isStaff = (u) => u && (u.role === 'manager' || u.role === 'admin');

// ---------- Cálculos (usados também pelas telas) ----------
export function addMonths(t, months) {
  const d = new Date(t); const day = d.getDate();
  d.setMonth(d.getMonth() + Math.floor(months));
  if (d.getDate() < day) d.setDate(0); // 31/jan + 1 mês = 28/fev
  const frac = months - Math.floor(months);
  return d.getTime() + Math.round(frac * 30.44 * DAY);
}
// Última retirada de calçado, próxima troca e situação do colaborador
export function footwearEligibility(userId, requests, settings, now = Date.now()) {
  const mine = requests.filter((r) => r.userId === userId && r.kind === 'footwear');
  const delivered = mine.filter((r) => r.status === 'delivered' && r.deliveredAt).sort((a, b) => b.deliveredAt - a.deliveredAt);
  const open = mine.find((r) => OPEN_STATUSES.includes(r.status)) || null;
  const last = delivered[0] || null;
  const months = Number(settings.footwearIntervalMonths) || 6;
  const nextAt = last ? addMonths(last.deliveredAt, months) : null;
  const eligible = !nextAt || nextAt <= now;
  const span = nextAt && last ? nextAt - last.deliveredAt : 1;
  const progress = !last ? 1 : Math.max(0, Math.min(1, (now - last.deliveredAt) / span));
  const daysLeft = eligible ? 0 : Math.ceil((nextAt - now) / DAY);
  return { last, lastAt: last?.deliveredAt || null, nextAt, eligible, open, daysLeft, progress, months, count: delivered.length };
}
// Previsão de trocas de calçado pelos próximos meses (com base na data de elegibilidade de cada colaborador)
export function footwearForecast(users, requests, settings, months = 6, now = Date.now()) {
  const start = new Date(now); start.setDate(1); start.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: months }, (_, i) => { const d = new Date(start); d.setMonth(d.getMonth() + i); return { start: d.getTime(), people: [], bySize: {}, byModel: {} }; });
  const idx = (t) => { for (let i = buckets.length - 1; i >= 0; i--) if (t >= buckets[i].start) return i; return 0; };
  // taxa de extraordinários (últimos 12 meses) por colaborador ativo e por mês
  const yearAgo = now - 365 * DAY;
  const extra = requests.filter((r) => r.kind === 'footwear' && r.extraordinary && r.createdAt >= yearAgo && r.source !== 'manual').length;
  const active = users.filter((u) => u.role === 'requester' && u.active !== false);
  const extraPerMonth = active.length ? extra / 12 : 0;
  let overdue = 0;
  for (const u of active) {
    const e = footwearEligibility(u.id, requests, settings, now);
    if (e.open) continue;
    const at = e.nextAt || now;
    if (at >= buckets[buckets.length - 1].start + 31 * DAY) continue;
    if (at < now) overdue++;
    const b = buckets[idx(Math.max(at, start.getTime()))];
    const model = u.footwearModel || e.last?.items?.[0]?.model || 'nao_informado';
    const size = u.sizes?.shoe || '?';
    b.people.push({ id: u.id, name: u.name, at, size, model });
    b.bySize[size] = (b.bySize[size] || 0) + 1;
    b.byModel[model] = (b.byModel[model] || 0) + 1;
  }
  buckets.forEach((b) => { b.expected = b.people.length; b.extra = extraPerMonth; b.total = b.expected + extraPerMonth; });
  return { buckets, overdue, extraPerMonth };
}
export function leadStats(requests, now = Date.now(), days = 180) {
  const since = now - days * DAY;
  const done = requests.filter((r) => r.source !== 'manual' && r.createdAt >= since);
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null);
  const span = (a, b) => (a && b && b >= a ? (b - a) / DAY : null);
  const pick = (f) => done.map(f).filter((x) => x != null);
  const decided = done.filter((r) => r.buyerAt);
  return {
    total: avg(pick((r) => (r.status === 'delivered' ? span(r.createdAt, r.deliveredAt) : null))),
    adm: avg(pick((r) => span(r.createdAt, r.admAt))),
    buyer: avg(pick((r) => span(r.admAt, r.buyerAt))),
    sap: avg(pick((r) => (r.buyerDecision === 'approve' ? span(r.buyerAt, r.orderedAt) : null))),
    approvalRate: decided.length ? decided.filter((r) => r.buyerDecision === 'approve').length / decided.length : null,
    decided: decided.length,
    extraordinaryShare: done.length ? done.filter((r) => r.extraordinary).length / done.length : null,
    count: done.length,
  };
}
// prazo (SLA) da etapa atual
export function stageAge(r, settings, now = Date.now()) {
  const since = r.status === 'pending_adm' ? r.createdAt : r.status === 'appeal' ? r.appealAt : r.status === 'buyer' ? (r.admAt || r.createdAt) : r.status === 'approved' ? r.buyerAt : null;
  if (!since) return null;
  const limit = r.status === 'buyer' ? settings.slaBuyerDays : r.status === 'approved' ? settings.slaSapDays : settings.slaAdmDays;
  const days = (now - since) / DAY;
  return { days, limit, late: days > limit };
}
// Remessas de uniforme: a próxima é contada a partir da última entrega registrada (visível só para a gestão)
export function shipmentInfo(shipments, settings, now = Date.now()) {
  const list = [...(shipments || [])].sort((a, b) => b.at - a.at);
  const last = list[0] || null;
  const days = Number(settings.uniformShipmentDays) || 90;
  const nextAt = last ? last.at + days * DAY : null;
  return { last, nextAt, days, daysLeft: nextAt ? Math.ceil((nextAt - now) / DAY) : null, list };
}
// Campanha de atualização de dados (remessa): aberta, no escopo do colaborador
export const campaignFor = (u, campaigns) => (campaigns || []).filter((c) => c.status === 'open' && (c.teamId === 'all' || c.teamId === u.ownerId)).sort((a, b) => a.deadline - b.deadline)[0] || null;
// tamanhos de uniforme travados depois da assinatura, até a campanha ser encerrada
export const uniformLocked = (u, campaigns) => { const id = u?.uniformLock?.campaignId; return !!id && (campaigns || []).some((c) => c.id === id && c.status === 'open'); };
// Dados que faltam no cadastro do colaborador (para o relatório de pendências)
export function missingData(u) {
  const out = [];
  if (!u.sizes?.shoe) out.push('nº do calçado');
  if (!u.sizes?.shirt) out.push('camiseta');
  if (!u.sizes?.pants) out.push('calça');
  if (!u.footwearModel) out.push('modelo de calçado');
  if (!u.workTeam) out.push('time');
  if (!u.sector) out.push('linha/setor');
  if (!u.shift) out.push('turno');
  return out;
}
const parseDate = (v) => {
  v = String(v || '').trim();
  let m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (m) { const y = Number(m[3]) < 100 ? 2000 + Number(m[3]) : Number(m[3]); m = [0, y, m[2], m[1]]; }
  else m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) { const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])]; const d = new Date(y, mo - 1, da, 12); return d.getMonth() === mo - 1 && d.getDate() === da && y > 1990 ? d.getTime() : NaN; }
  return NaN;
};
export function guessModel(text) {
  const t = String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (!t) return null;
  const direct = FOOTWEAR.find((f) => f.id === t); if (direct) return direct.id;
  const bota = t.includes('bota'), amarrar = t.includes('amarr') || t.includes('especial'), anti = t.includes('anti');
  if (t.includes('botina')) return amarrar ? 'botina_amarrar' : 'botina_elastico';
  if (bota) return 'bota_estival';
  if (t.includes('sapato') || t.includes('calcado')) return anti ? 'sapato_antiestatico' : t.includes('vaqueta') ? 'sapato_vaqueta' : t.includes('cadar') ? 'sapato_cadarco' : 'sapato_vaqueta';
  return null;
}
export const itemsLabel = (r) => (r.items || []).map((i) => (i.piece === 'footwear' ? `${footwearById(i.model)?.short || 'Calçado'} nº ${sizeLabel(i.size, i.sizeNote)}` : `${i.qty}× ${PIECES[i.piece] || i.label || 'Peça'}${i.size ? ` ${sizeLabel(i.size, i.sizeNote)}` : ''}`)).join(' · ');

function publicUser(u) {
  if (!u) return null;
  const { passwordHash, failedAttempts, lockedUntil, authUid, authEmail, ...rest } = u;
  return { ...rest, locked: !!(lockedUntil && lockedUntil > Date.now()) };
}
function cleanSizes(s = {}, prev = {}) {
  const pick = (v, list) => (v === SPECIAL || list.includes(String(v)) ? String(v) : null);
  const out = {
    shoe: s.shoe === undefined ? prev.shoe ?? null : pick(s.shoe, SHOE_SIZES),
    shoeNote: '', shirt: s.shirt === undefined ? prev.shirt ?? null : pick(s.shirt, SHIRT_SIZES),
    shirtNote: '', pants: s.pants === undefined ? prev.pants ?? null : pick(s.pants, PANTS_SIZES), pantsNote: '',
  };
  for (const k of ['shoe', 'shirt', 'pants']) {
    const note = String(s[`${k}Note`] ?? prev[`${k}Note`] ?? '').trim().slice(0, 80);
    if (out[k] === SPECIAL) { if (note.length < 2) throw new AppError(`Descreva a medida especial (${{ shoe: 'calçado', shirt: 'camiseta', pants: 'calça' }[k]}).`); out[`${k}Note`] = note; }
  }
  return out;
}
const sizeDiff = (a = {}, b = {}) => {
  const names = { shoe: 'Calçado', shirt: 'Camiseta', pants: 'Calça' };
  return Object.keys(names).filter((k) => (a[k] || null) !== (b[k] || null) || (b[k] === SPECIAL && (a[`${k}Note`] || '') !== (b[`${k}Note`] || '')))
    .map((k) => `${names[k]}: ${sizeLabel(a[k], a[`${k}Note`])} → ${sizeLabel(b[k], b[`${k}Note`])}`);
};
const MAX_PHOTO_CHARS = 900000; // ~650 KB de imagem; o documento do Firestore aceita até 1 MB

export function createService(repo, { now = () => Date.now(), resolveUser = null, hashPasswords = true, checkPassword = null } = {}) {
  const mkHash = hashPasswords ? hashPassword : async () => null;
  const settings = () => ({ ...DEFAULT_SETTINGS, ...(repo.get('settings', 'main') || {}) });
  const catalog = () => { const c = repo.get('settings', 'catalog'); const out = { items: c?.items?.length ? c.items : DEFAULT_CATALOG.items, contract: { ...DEFAULT_CATALOG.contract, ...(c?.contract || {}) } }; applyCatalog(out); return out; };
  const requireCatalog = (u) => { if (!(u.role === 'manager' || u.role === 'buyer')) throw new AppError('Apenas o gestor e o comprador alteram o catálogo.', 403); };
  const saveCatalog = (c) => { repo.put('settings', { id: 'catalog', items: c.items, contract: c.contract }); applyCatalog(c); };

  function audit(actor, action, detail) {
    repo.put('audit', { id: randomId(8), at: now(), actorId: actor?.id || null, actorName: actor?.name || 'Sistema', action, detail });
  }
  function notify(userId, text, requestId, extra = {}) {
    if (!userId) return;
    repo.put('notifications', { id: randomId(8), userId, text, requestId: requestId || null, at: now(), read: false, ...extra });
  }
  // avisos para a gestão: caixa dos gestores + ADM responsável pelo colaborador
  function notifyStaff(actor, teamId, text, requestId, extra) {
    if (actor?.role !== 'manager') notify(MANAGERS_INBOX, text, requestId, extra);
    const owner = teamId ? repo.get('users', teamId) : null;
    if (owner && owner.role === 'admin' && owner.id !== actor?.id) notify(owner.id, text, requestId, extra);
  }
  async function confirmPassword(user, password) {
    const ok = checkPassword ? await checkPassword(user, password || '') : await verifyPassword(password || '', user.passwordHash);
    if (!ok) throw new AppError('Senha incorreta. Digite a senha que você usa para entrar.', 400);
  }
  // sequencial único de 5 dígitos (não reinicia por ano; só o reboot zera)
  function nextSeq() {
    const meta = repo.get('meta', 'counter') || { id: 'counter', n: 0 };
    meta.n = (Number(meta.n) || 0) + 1; repo.put('meta', meta);
    return meta.n;
  }
  function auth(token) {
    if (!token) throw new AppError('Sessão expirada. Entre novamente.', 401);
    const s = repo.get('sessions', token);
    if (!s || s.expires < now()) { if (s) repo.del('sessions', token); throw new AppError('Sessão expirada. Entre novamente.', 401); }
    const u = repo.get('users', s.userId);
    if (!u || u.active === false) throw new AppError('Acesso desativado. Procure o gestor.', 401);
    return u;
  }
  const requireManager = (u) => { if (u.role !== 'manager') throw new AppError('Apenas o gestor pode fazer isso.', 403); };
  const requireStaff = (u) => { if (!isStaff(u)) throw new AppError('Apenas gestores e ADMs podem fazer isso.', 403); };
  const canManage = (actor, target) => !!target && (actor.role === 'manager' || (actor.role === 'admin' && target.id !== actor.id && target.ownerId === actor.id && target.role === 'requester'));
  const requireManage = (actor, target) => {
    requireStaff(actor);
    if (!target) throw new AppError('Cadastro não encontrado.', 404);
    if (!canManage(actor, target)) throw new AppError('Este colaborador não faz parte do seu time.', 403);
  };
  const canSeeRecord = (actor, x) => actor.role === 'manager' || actor.role === 'buyer' || x.userId === actor.id || (actor.role === 'admin' && x.teamId === actor.id);
  const requireRecord = (actor, x) => { requireStaff(actor); if (!(actor.role === 'manager' || x.teamId === actor.id)) throw new AppError('Este pedido não é do seu time.', 403); };
  function getReq(id) { const r = repo.get('requests', id); if (!r) throw new AppError('Pedido não encontrado.', 404); return r; }
  function pushHistory(r, user, action, note, kind = '') {
    (r.history ||= []).push({ at: now(), by: user?.id || null, byName: user?.name || 'Sistema', role: user?.role || '', action, note: note || '', kind });
    r.updatedAt = now();
  }
  function savePhotos(list, r, kind) {
    const ids = [];
    for (const data of list || []) {
      if (typeof data !== 'string' || !/^data:image\/(jpeg|png|webp|svg\+xml);/.test(data)) throw new AppError('Envie apenas imagens (foto da câmera ou da galeria).');
      if (data.length > MAX_PHOTO_CHARS) throw new AppError('Uma das fotos ficou grande demais. Tire a foto de novo.');
      const id = randomId(10);
      repo.put('photos', { id, requestId: r.id, userId: r.userId, teamId: r.teamId, kind, data, at: now() });
      ids.push(id);
    }
    return ids;
  }

  function pastPickup(user, { userId, kind, model, at, note, silent }) {
    const target = repo.get('users', userId); requireManage(user, target);
    const t = Number(at);
    if (!(t > 0) || t > now() + 60000) throw new AppError('Informe a data da retirada (não pode estar no futuro).');
    const sz = target.sizes || {};
    let items;
    if (kind === 'uniform') { const it = itemById(model) && itemById(model).kind === 'uniform' ? itemById(model) : (UNIFORMS.find((x) => x.size === 'shirt') || UNIFORMS[0] || { id: 'camiseta', label: 'Camiseta', size: 'shirt', price: 0 }); items = [{ piece: it.id, label: it.label, size: it.size === 'none' ? null : sz[it.size] || null, qty: 1, sapItem: null, unitPrice: it.price || 0, itemCode: codeFor(it, it.size === 'none' ? null : sz[it.size]) }]; }
    else { const m = footwearById(model) || footwearById(target.footwearModel) || FOOTWEAR[0]; items = [{ piece: 'footwear', model: m.id, label: m.label, size: sz.shoe || null, sizeNote: sz.shoeNote || '', qty: 1, sapItem: null, unitPrice: m.price || 0, itemCode: codeFor(m, sz.shoe) }]; }
    const r = {
      id: randomId(10), code: `HIST-${randomId(2).toUpperCase()}`, kind: kind === 'uniform' ? 'uniform' : 'footwear', userId: target.id, userName: target.name, matricula: target.matricula,
      sector: target.sector || '', shift: target.shift || '', workTeam: target.workTeam || '', teamId: target.ownerId || null, teamName: target.ownerName || '', requestedBy: user.id, requestedByName: user.name,
      items, extraordinary: false, justification: String(note || 'Retirada anterior ao sistema').slice(0, 300), photoIds: [], docPhotoIds: [],
      status: 'delivered', deliveredAt: t, createdAt: t, updatedAt: now(), source: 'manual', history: [],
    };
    pushHistory(r, user, 'Retirada anterior registrada', `${fmtD(t)}${note ? ` · ${note}` : ''}`, 'delivered');
    repo.put('requests', r);
    if (!silent) audit(user, 'Retirada anterior registrada', `${target.name} · ${fmtD(t)}`);
    return r;
  }

  const actions = {
    async login({ matricula, password, device }) {
      const m = String(matricula || '').trim();
      const u = repo.all('users').find((x) => String(x.matricula) === m);
      if (!u || u.active === false) throw new AppError('Matrícula ou senha incorretas.', 401);
      if (u.lockedUntil && u.lockedUntil > now()) throw new AppError(`Muitas tentativas. Tente de novo em ${Math.ceil((u.lockedUntil - now()) / 60000)} min ou peça ao gestor para redefinir sua senha.`, 423);
      if (!(await verifyPassword(password || '', u.passwordHash))) {
        u.failedAttempts = (u.failedAttempts || 0) + 1;
        if (u.failedAttempts >= 5) { u.lockedUntil = now() + 10 * 60000; u.failedAttempts = 0; audit(u, 'Conta bloqueada', '5 tentativas de senha incorretas'); }
        repo.put('users', u);
        throw new AppError('Matrícula ou senha incorretas.', 401);
      }
      u.failedAttempts = 0; u.lockedUntil = null; u.lastLoginAt = now();
      repo.put('users', u);
      const token = randomId(24);
      repo.put('sessions', { id: token, userId: u.id, created: now(), expires: now() + 90 * DAY, device: String(device || '').slice(0, 120) });
      return { token, user: publicUser(u) };
    },
    async logout(_, __, token) { if (token) repo.del('sessions', token); return { ok: true }; },

    async changeOwnPassword(user, { current, next }) {
      if (!user.mustChangePassword && !(await verifyPassword(current || '', user.passwordHash))) throw new AppError('Senha atual incorreta.');
      validatePassword(next);
      user.passwordHash = await mkHash(next); user.mustChangePassword = false;
      repo.put('users', user);
      audit(user, 'Senha alterada', 'Pelo próprio usuário');
      return { user: publicUser(user) };
    },

    async bootstrap(user) {
      const role = user.role;
      const see = (x) => canSeeRecord(user, x);
      const users = role === 'manager' ? repo.all('users') : role === 'admin' ? repo.all('users').filter((u) => u.id === user.id || u.ownerId === user.id) : [user];
      const inbox = (n) => n.userId === user.id || (role === 'manager' && n.userId === MANAGERS_INBOX) || (role === 'buyer' && n.userId === BUYERS_INBOX);
      // registros excluídos (pedido, remessa ou cadastro) ficam só na auditoria: os avisos deles somem
      const reqIds = new Set(repo.all('requests').map((r) => r.id));
      const deletedCampaigns = new Set([...repo.all('campaigns'), ...repo.all('campaignsDeleted')].filter((c) => c.status === 'deleted').map((c) => c.id));
      const userIds = isStaff(user) ? new Set(repo.all('users').map((u) => u.id)) : null;
      const alive = (n) => !(n.requestId && !reqIds.has(n.requestId))
        && !(n.campaignId && deletedCampaigns.has(n.campaignId))
        && !(userIds && n.userRef && !userIds.has(n.userRef));
      return {
        user: publicUser(user), settings: settings(), catalog: catalog(),
        requests: repo.all('requests').filter(see).sort((a, b) => b.createdAt - a.createdAt),
        users: users.map(publicUser),
        sizeChanges: isStaff(user) ? repo.all('sizeChanges').filter((c) => role === 'manager' || c.teamId === user.id).sort((a, b) => b.at - a.at) : repo.all('sizeChanges').filter((c) => c.userId === user.id).sort((a, b) => b.at - a.at),
        notifications: repo.all('notifications').filter(inbox).filter(alive).sort((a, b) => b.at - a.at).slice(0, 100),
        shipments: isStaff(user) ? repo.all('shipments').sort((a, b) => b.at - a.at) : [],
        campaigns: repo.all('campaigns').filter((c) => c.status !== 'deleted').filter((c) => role === 'manager' || (role === 'admin' ? (c.teamId === 'all' || c.teamId === user.id) : role === 'requester' && c.status === 'open')).sort((a, b) => b.createdAt - a.createdAt),
        confirmations: repo.all('confirmations').filter((c) => role === 'manager' || (role === 'admin' ? c.teamId === user.id : c.userId === user.id)).sort((a, b) => b.at - a.at),
        audit: role === 'manager' ? repo.all('audit').sort((a, b) => b.at - a.at).slice(0, 300) : [],
        serverTime: now(),
      };
    },

    // Colaborador (ou gestão em nome dele) atualiza os tamanhos; a gestão recebe um aviso
    async saveSizes(user, { userId, sizes, footwearModel, workTeam }) {
      let target = user;
      if (userId && userId !== user.id) { target = repo.get('users', userId); requireManage(user, target); }
      const before = target.sizes || {};
      const after = cleanSizes(sizes || {}, before);
      const diff = sizeDiff(before, after);
      if (target.id === user.id && user.role === 'requester' && uniformLocked(target, repo.all('campaigns'))
        && ['shirt', 'shirtNote', 'pants', 'pantsNote'].some((k) => (before[k] || '') !== (after[k] || ''))) {
        throw new AppError('Você já confirmou e assinou os tamanhos de uniforme para a remessa em andamento. Para mudar camiseta ou calça, fale com o seu ADM.', 409);
      }
      const modelChanged = footwearModel !== undefined && (footwearModel || null) !== (target.footwearModel || null);
      if (footwearModel !== undefined && footwearModel && !footwearById(footwearModel)) throw new AppError('Modelo de calçado inválido.');
      const team = workTeam === undefined ? (target.workTeam || '') : String(workTeam || '').trim().slice(0, 60);
      const teamChanged = team !== (target.workTeam || '');
      if (teamChanged) { target.workTeam = team; repo.put('users', target); audit(user, 'Time atualizado', `${target.name} · ${team || 'sem time'}`); }
      if (!diff.length && !modelChanged) return { user: publicUser(target), changed: teamChanged };
      target.sizes = after; target.sizesUpdatedAt = now();
      if (modelChanged) target.footwearModel = footwearModel || null;
      repo.put('users', target);
      if (diff.length) {
        repo.put('sizeChanges', { id: randomId(8), userId: target.id, userName: target.name, matricula: target.matricula, teamId: target.ownerId || null, by: user.id, byName: user.name, before, after, diff, at: now() });
        const who = target.id === user.id ? target.name : `${user.name} (para ${target.name})`;
        notifyStaff(user, target.ownerId, `${who} alterou tamanhos: ${diff.join(' · ')}`, null, { kind: 'size', userRef: target.id });
        audit(user, 'Tamanhos alterados', `${target.name} · ${diff.join(' · ')}`);
      }
      return { user: publicUser(target), changed: true };
    },

    async createRequest(user, p) {
      const s = settings();
      let target = user;
      const onBehalf = p.forUserId && p.forUserId !== user.id;
      if (onBehalf) { target = repo.get('users', p.forUserId); requireManage(user, target); }
      else if (user.role !== 'requester') throw new AppError('Use “Pedido em nome” no cadastro do colaborador.', 400);
      const kind = p.kind === 'uniform' ? 'uniform' : 'footwear';
      if (kind === 'uniform' && !onBehalf && uniformLocked(target, repo.all('campaigns'))) throw new AppError('Você assinou o termo de ciência da remessa em andamento: novos pedidos e trocas de uniforme ficam bloqueados até a remessa ser encerrada. Fale com o seu ADM se houver defeito.', 409);
      const sz = target.sizes || {};
      const justification = String(p.justification || '').trim();
      if (justification.length < 15) throw new AppError('Explique com suas palavras o motivo da solicitação (mínimo 15 caracteres).');
      const photos = Array.isArray(p.photos) ? p.photos : [];
      if (!photos.length) throw new AppError('Anexe pelo menos uma foto do seu EPI atual.');
      if (photos.length > s.maxPhotos) throw new AppError(`Envie no máximo ${s.maxPhotos} fotos.`);
      let items, extraordinary, extraReason = '', special = null;
      if (kind === 'footwear') {
        const model = footwearById(p.model);
        if (!model) throw new AppError('Escolha o modelo de calçado.');
        if (!sz.shoe) throw new AppError('Cadastre o número do calçado no perfil antes de pedir.');
        const el = footwearEligibility(target.id, repo.all('requests'), s, now());
        if (el.open) throw new AppError(`Já existe o pedido de calçado ${el.open.code} em andamento (${STATUS[el.open.status].toLowerCase()}). Aguarde a conclusão.`, 409);
        extraordinary = !el.eligible;
        if (extraordinary) extraReason = `Troca antes do prazo: próxima troca normal em ${fmtD(el.nextAt)}`;
        if (model.active === false) throw new AppError('Este modelo saiu do catálogo. Escolha outro.');
        if (!footwearFor(target).includes(model)) throw new AppError(`${model.label} não está liberado para o time ${onBehalf ? 'deste colaborador' : 'seu'}.`);
        if (sz.shoe !== SPECIAL && !hasSize(model, sz.shoe)) throw new AppError(`${model.label} não tem o nº ${sz.shoe} no contrato. Escolha outro modelo.`);
        items = [{ piece: 'footwear', model: model.id, label: model.label, size: sz.shoe, sizeNote: sz.shoeNote || '', qty: 1, sapItem: null, unitPrice: model.price || 0, itemCode: codeFor(model, sz.shoe), brand: model.brand || '' }];
        if (model.special) {
          const sp = p.special || {};
          if (sp.mode === 'photo') { if (!sp.photo) throw new AppError('Anexe a foto do botton de calçado especial ou do laudo médico.'); special = { mode: 'photo' }; }
          else if (sp.mode === 'declaration') { if (sp.accepted !== true) throw new AppError('Para seguir sem o documento, marque a declaração.'); special = { mode: 'declaration', text: DECLARATION_TEXT, at: now() }; }
          else throw new AppError('Calçado especial: anexe o botton ou laudo, ou marque a declaração.');
        }
      } else {
        const max = s.maxQtyPerPiece;
        items = [];
        const allowed = uniformsFor(target);
        for (const it of UNIFORMS) {
          const q = Math.round(Number(p.qty?.[it.id] || 0));
          if (q && !allowed.includes(it)) throw new AppError(`${it.label} não está liberada para ${onBehalf ? 'este colaborador' : 'você'}.`);
          if (!q) continue;
          if (q < 0 || q > max) throw new AppError(`Quantidade de ${it.label.toLowerCase()} deve ser de 1 a ${max}.`);
          const key = it.size === 'none' ? null : it.size;
          if (key && !sz[key]) throw new AppError(`Cadastre o tamanho de ${key === 'pants' ? 'calça' : key === 'shoe' ? 'calçado' : 'camiseta'} no perfil antes de pedir ${it.label.toLowerCase()}.`);
          items.push({ piece: it.id, label: it.label, size: key ? sz[key] : null, sizeNote: key ? sz[`${key}Note`] || '' : '', qty: q, sapItem: null, unitPrice: it.price || 0, itemCode: codeFor(it, key ? sz[key] : null) });
        }
        if (!items.length) throw new AppError('Escolha a quantidade de pelo menos uma peça.');
        const tot = (k) => items.filter((x) => itemById(x.piece)?.size === k).reduce((a, x) => a + x.qty, 0);
        if (tot('shirt') > s.maxShirtsPerRequest) throw new AppError(`No máximo ${s.maxShirtsPerRequest} camiseta${s.maxShirtsPerRequest === 1 ? '' : 's'} por colaborador.`);
        if (tot('pants') > s.maxPantsPerRequest) throw new AppError(`No máximo ${s.maxPantsPerRequest} calça${s.maxPantsPerRequest === 1 ? '' : 's'} por colaborador.`);
        extraordinary = true; extraReason = 'Uniforme: todo pedido é extraordinário';
      }
      const r = {
        id: randomId(10), code: '', kind, userId: target.id, userName: target.name, matricula: target.matricula,
        sector: target.sector || '', shift: target.shift || '', workTeam: target.workTeam || '', teamId: target.ownerId || null, teamName: target.ownerName || '',
        requestedBy: user.id, requestedByName: user.name, items, extraordinary, extraReason, justification: justification.slice(0, 1200),
        special, photoIds: [], docPhotoIds: [], status: 'pending_adm', protocol: null, sapOrder: null, appealCount: 0,
        createdAt: now(), updatedAt: now(), source: 'app', history: [],
      };
      r.code = requestCode(r, user, target, now(), nextSeq());
      r.photoIds = savePhotos(photos, r, 'epi');
      if (special?.mode === 'photo') r.docPhotoIds = savePhotos([p.special.photo], r, 'doc');
      pushHistory(r, user, 'Solicitado', onBehalf ? `Registrado por ${user.name} em nome do colaborador` : (extraordinary ? 'Solicitação extraordinária' : 'Troca no prazo'), 'request');
      repo.put('requests', r);
      notifyStaff(user, r.teamId, `${target.name} pediu ${itemsLabel(r)}${extraordinary ? ' · EXTRAORDINÁRIO' : ''}`, r.id, { kind: extraordinary ? 'extra' : 'new' });
      audit(user, 'Pedido criado', `${r.code} · ${target.name} · ${itemsLabel(r)}${extraordinary ? ' · extraordinário' : ''}`);
      return { request: r };
    },

    async getPhotos(user, { ids }) {
      const out = [];
      for (const id of (ids || []).slice(0, 12)) {
        const ph = repo.get('photos', id);
        if (ph && canSeeRecord(user, ph)) out.push(ph);
      }
      return { photos: out };
    },

    async cancelRequest(user, { id, note }) {
      const r = getReq(id);
      if (r.userId === user.id) { if (r.status !== 'pending_adm') throw new AppError('Só dá para cancelar enquanto o pedido aguarda o ADM.'); }
      else { requireRecord(user, r); if (!['pending_adm', 'buyer', 'approved', 'appeal'].includes(r.status)) throw new AppError('Este pedido não pode mais ser cancelado.'); }
      r.status = 'cancelled'; pushHistory(r, user, 'Cancelado', note || '', 'cancel'); repo.put('requests', r);
      if (r.userId !== user.id) notify(r.userId, `Pedido ${r.code} cancelado por ${user.name}.`, r.id, { kind: 'declined', reason: note || '' });
      audit(user, 'Pedido cancelado', r.code);
      return { request: r };
    },

    // ADM: registra a requisição (com o código do produto do catálogo) e envia ao comprador, ou recusa com justificativa
    async admReview(user, { id, decision, note, sapOrder }) {
      const r = getReq(id);
      requireRecord(user, r);
      if (!['pending_adm', 'appeal'].includes(r.status)) throw new AppError('Este pedido não está na etapa do ADM.');
      const fromAppeal = r.status === 'appeal';
      note = String(note || '').trim();
      if (decision === 'forward') {
        const prot = productCodeText(r);
        const sap = String(sapOrder ?? r.sapOrder ?? '').trim().toUpperCase();
        if (!/^[A-Z0-9]{10}$/.test(sap)) throw new AppError('Informe o número do pedido SAP (exatamente 10 caracteres, letras ou números).');
        r.sapOrder = sap;
        r.protocol = prot || null; r.status = 'buyer'; r.admAt = now(); r.admBy = user.id; r.admByName = user.name; r.admNote = note.slice(0, 600);
        pushHistory(r, user, fromAppeal ? 'Recurso aceito · reenviado ao comprador' : 'Requisição registrada', [`Pedido SAP ${sap}`, prot && `Código do produto ${prot}`, note].filter(Boolean).join(' · '), 'adm');
        notify(r.userId, `Pedido ${r.code}: requisição registrada com o pedido SAP ${sap}${prot ? ` (código do produto ${prot})` : ''}. Agora está com o comprador.`, r.id, { kind: 'forwarded', reason: note });
        notify(BUYERS_INBOX, `${r.userName}: ${itemsLabel(r)} · pedido SAP ${sap} · cód. produto ${prot || '—'}${r.extraordinary ? ' · EXTRAORDINÁRIO' : ''}${fromAppeal ? ' · RECURSO' : ''}`, r.id, { kind: fromAppeal ? 'appeal' : 'new' });
      } else if (decision === 'decline') {
        if (note.length < 5) throw new AppError('Escreva o motivo da recusa.');
        r.status = 'declined'; r.declinedBy = 'adm'; r.decisionNote = note.slice(0, 600); r.decidedAt = now(); r.decidedByName = user.name;
        if (fromAppeal) r.appealClosed = true;
        pushHistory(r, user, fromAppeal ? 'Recurso negado' : 'Recusado pelo ADM', note, 'decline');
        notify(r.userId, `Pedido ${r.code} ${fromAppeal ? 'teve o recurso negado' : 'recusado pelo ADM'}.`, r.id, { kind: 'declined', reason: note, decidedBy: user.name });
      } else throw new AppError('Decisão inválida.');
      repo.put('requests', r);
      audit(user, decision === 'forward' ? 'Requisição enviada ao comprador' : 'Pedido recusado (ADM)', `${r.code} · ${r.userName}${r.protocol ? ` · cód. produto ${r.protocol}` : ''}`);
      return { request: r };
    },

    // Comprador: aprova ou recusa (recusa sempre justificada)
    async buyerDecide(user, { id, decision, note }) {
      if (user.role !== 'buyer') throw new AppError('Apenas o comprador pode aprovar ou recusar nesta etapa.', 403);
      const r = getReq(id);
      if (r.status !== 'buyer') throw new AppError('Este pedido não está aguardando o comprador.');
      note = String(note || '').trim();
      Object.assign(r, { buyerAt: now(), buyerId: user.id, buyerName: user.name, buyerNote: note.slice(0, 600), buyerDecision: decision });
      if (decision === 'approve') {
        r.status = 'approved';
        pushHistory(r, user, 'Aprovado pelo comprador', note, 'approve');
        notify(r.userId, `Pedido ${r.code} aprovado pelo comprador. Aguarde o número do pedido SAP.`, r.id, { kind: 'approved', reason: note, decidedBy: user.name });
        notifyStaff(user, r.teamId, `Comprador aprovou ${r.code} (${r.userName}). Informe o pedido SAP.`, r.id, { kind: 'approved' });
      } else if (decision === 'decline') {
        if (note.length < 10) throw new AppError('Justifique a recusa (mínimo 10 caracteres). O colaborador e o ADM vão ler.');
        r.status = 'declined'; r.declinedBy = 'buyer'; r.decisionNote = note; r.decidedAt = now(); r.decidedByName = user.name;
        pushHistory(r, user, 'Recusado pelo comprador', note, 'decline');
        notify(r.userId, `Pedido ${r.code} recusado pelo comprador.`, r.id, { kind: 'declined', reason: note, decidedBy: user.name });
        notifyStaff(user, r.teamId, `Comprador recusou ${r.code} (${r.userName}): ${note}`, r.id, { kind: 'declined' });
      } else throw new AppError('Decisão inválida.');
      repo.put('requests', r);
      audit(user, decision === 'approve' ? 'Comprador aprovou' : 'Comprador recusou', `${r.code} · ${r.userName}${decision === 'decline' ? ` · ${note}` : ''}`);
      return { request: r };
    },

    // Recurso: o colaborador (ou a gestão) pede nova análise de um pedido recusado
    async appeal(user, { id, text }) {
      const r = getReq(id);
      if (r.userId !== user.id) requireRecord(user, r);
      if (r.status !== 'declined') throw new AppError('Só pedidos recusados podem ter recurso.');
      const s = settings();
      if (r.appealClosed || (r.appealCount || 0) >= s.appealsAllowed) throw new AppError('O recurso deste pedido já foi usado.');
      text = String(text || '').trim();
      if (text.length < 15) throw new AppError('Explique por que o pedido deve ser reavaliado (mínimo 15 caracteres).');
      r.status = 'appeal'; r.appealCount = (r.appealCount || 0) + 1; r.appealText = text.slice(0, 1000); r.appealAt = now();
      pushHistory(r, user, 'Solicitação de recurso', text, 'appeal');
      repo.put('requests', r);
      notifyStaff(user, r.teamId, `${r.userName} pediu recurso do pedido ${r.code}.`, r.id, { kind: 'appeal', reason: text });
      audit(user, 'Recurso solicitado', `${r.code} · ${r.userName}`);
      return { request: r };
    },

    // Devolutiva SAP: número do pedido (10 caracteres) e código do item (10 dígitos)
    async setSap(user, { id, sapOrder, sapItems }) {
      const r = getReq(id);
      requireRecord(user, r);
      if (!['approved', 'ordered', 'ready'].includes(r.status)) throw new AppError('O pedido SAP só pode ser informado depois da aprovação do comprador.');
      const order = String(sapOrder || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{10}$/.test(order)) throw new AppError('O número do pedido SAP deve ter exatamente 10 caracteres (letras ou números).');
      const codes = (sapItems || []).map((x) => String(x || '').trim());
      if (codes.length !== r.items.length || codes.some((c) => !/^\d{10}$/.test(c))) throw new AppError('O código do item deve ter exatamente 10 dígitos (um para cada item).');
      const first = r.status === 'approved';
      r.sapOrder = order; r.items = r.items.map((it, i) => ({ ...it, sapItem: codes[i] }));
      if (first) { r.status = 'ordered'; r.orderedAt = now(); r.orderedByName = user.name; }
      pushHistory(r, user, first ? 'Pedido SAP emitido' : 'Números SAP corrigidos', `Pedido ${order} · item ${codes.join(', ')}`, 'sap');
      repo.put('requests', r);
      notify(r.userId, `Pedido ${r.code}: pedido SAP ${order} · código do item ${codes.join(', ')}.`, r.id, { kind: 'sap' });
      audit(user, 'Pedido SAP informado', `${r.code} · ${order} · ${codes.join(', ')}`);
      return { request: r };
    },

    async markReady(user, { id, note }) {
      const r = getReq(id); requireRecord(user, r);
      if (r.status !== 'ordered') throw new AppError('Informe o pedido SAP antes de liberar a retirada.');
      r.status = 'ready'; r.readyAt = now();
      pushHistory(r, user, 'Disponível para retirada', note || '', 'ready'); repo.put('requests', r);
      notify(r.userId, `Seu ${r.kind === 'footwear' ? 'calçado' : 'uniforme'} (${r.code}) está disponível para retirada.${note ? ` ${note}` : ''}`, r.id, { kind: 'ready' });
      audit(user, 'Liberado para retirada', r.code);
      return { request: r };
    },

    async markDelivered(user, { id, at }) {
      const r = getReq(id);
      const own = r.userId === user.id;
      if (!own) requireRecord(user, r);
      if (own && r.status !== 'ready') throw new AppError('Confirme a retirada quando o pedido estiver disponível.');
      if (!own && !['ordered', 'ready'].includes(r.status)) throw new AppError('O pedido ainda não foi emitido no SAP.');
      const t = !own && at ? Number(at) : now();
      if (!(t > 0) || t > now() + 60000) throw new AppError('A data da retirada não pode estar no futuro.');
      r.status = 'delivered'; r.deliveredAt = t; r.receivedAt = now();
      pushHistory(r, user, own ? 'Retirada confirmada pelo colaborador' : 'Retirada registrada', fmtD(t), 'delivered');
      repo.put('requests', r);
      if (!own) notify(r.userId, `Retirada do pedido ${r.code} registrada em ${fmtD(t)}.${r.kind === 'footwear' ? ` Próxima troca normal a partir de ${fmtD(addMonths(t, settings().footwearIntervalMonths))}.` : ''}`, r.id, { kind: 'delivered' });
      audit(user, 'Retirada registrada', `${r.code} · ${r.userName} · ${fmtD(t)}`);
      return { request: r };
    },

    // Retirada feita antes do sistema (carga inicial): define a data da última troca de calçado
    async recordPastPickup(user, p) { return { request: pastPickup(user, p) }; },

    // Importa retiradas anteriores de uma planilha (matrícula; tipo; modelo; data; observação)
    async importPickups(user, { rows }) {
      requireStaff(user);
      if (!Array.isArray(rows) || !rows.length) throw new AppError('Nenhuma linha para importar.');
      if (rows.length > 400) throw new AppError('Importe no máximo 400 linhas por vez.');
      const byMat = new Map(repo.all('users').map((u) => [String(u.matricula), u]));
      const errors = []; let created = 0;
      rows.forEach((r, i) => {
        const line = r.line || i + 1;
        try {
          const u = byMat.get(String(r.matricula || '').trim());
          if (!u) throw new AppError(`matrícula ${r.matricula || '(vazia)'} não cadastrada`);
          if (!canManage(user, u)) throw new AppError(`${u.name} não é do seu time`);
          const at = typeof r.at === 'number' ? r.at : parseDate(r.date);
          if (!(at > 0)) throw new AppError(`data inválida “${r.date || ''}”`);
          const kind = /uni|camis|cal[cç]a\b/i.test(String(r.kind || '')) ? 'uniform' : 'footwear';
          pastPickup(user, { userId: u.id, kind, model: guessModel(r.model) || u.footwearModel, at, note: r.note || 'Importado de planilha', silent: true });
          created++;
        } catch (e) { errors.push({ line, message: e.message }); }
      });
      if (created) audit(user, 'Retiradas importadas', `${created} registro(s)${errors.length ? ` · ${errors.length} linha(s) com erro` : ''}`);
      return { created, errors };
    },

    // Remessa de uniformes: data em que a remessa chegou e foi entregue a todos de uma vez
    async registerShipment(user, { at, note, requestIds }) {
      requireStaff(user);
      const t = Number(at);
      if (!(t > 0) || t > now() + 60000) throw new AppError('Informe a data da entrega da remessa (não pode estar no futuro).');
      let delivered = 0;
      for (const id of requestIds || []) {
        const r = repo.get('requests', id);
        if (!r || r.kind !== 'uniform' || !['ordered', 'ready'].includes(r.status)) continue;
        if (!(user.role === 'manager' || r.teamId === user.id)) continue;
        r.status = 'delivered'; r.deliveredAt = t; r.receivedAt = now(); r.shipmentAt = t;
        pushHistory(r, user, 'Entregue na remessa de uniformes', fmtD(t), 'delivered');
        repo.put('requests', r);
        notify(r.userId, `Seu uniforme (${r.code}) foi entregue na remessa de ${fmtD(t)}.`, r.id, { kind: 'delivered' });
        delivered++;
      }
      const sh = { id: randomId(8), at: t, note: String(note || '').slice(0, 200), by: user.id, byName: user.name, delivered, createdAt: now() };
      repo.put('shipments', sh);
      audit(user, 'Remessa de uniformes registrada', `${fmtD(t)} · ${delivered} pedido(s) entregues`);
      return { shipment: sh, delivered };
    },
    async deleteShipment(user, { id }) {
      requireManager(user);
      const sh = repo.get('shipments', id); if (!sh) throw new AppError('Remessa não encontrada.', 404);
      repo.del('shipments', id); audit(user, 'Remessa removida', fmtD(sh.at));
      return { ok: true };
    },

    // ---------- Catálogo de itens e contrato (gestor e comprador) ----------
    async saveCatalogItem(user, p) {
      requireCatalog(user);
      const c = catalog(); const items = c.items.map((x) => ({ ...x }));
      const kind = p.kind === 'uniform' ? 'uniform' : 'footwear';
      const label = String(p.label || '').trim().slice(0, 80);
      if (label.length < 3) throw new AppError('Escreva a descrição do item.');
      const code = String(p.code || '').trim().slice(0, 20);
      if (code && !/^[A-Za-z0-9.-]{3,20}$/.test(code)) throw new AppError('O código do item deve ter de 3 a 20 letras ou números.');
      const price = p.price === '' || p.price == null ? 0 : Number(String(p.price).replace(',', '.'));
      if (!(price >= 0 && price < 100000)) throw new AppError('Preço inválido.');
      const size = kind === 'footwear' ? 'shoe' : (['shirt', 'pants', 'none'].includes(p.size) ? p.size : 'shirt');
      const sizeList = size === 'shirt' ? SHIRT_SIZES : size === 'pants' ? PANTS_SIZES : size === 'shoe' ? SHOE_SIZES : [];
      const codes = {};
      for (const [k, v] of Object.entries(p.codes || {})) {
        const c2 = String(v || '').trim(); if (!c2 || !sizeList.includes(k)) continue;
        if (!/^[A-Za-z0-9.-]{3,20}$/.test(c2)) throw new AppError(`Código do tamanho ${k} inválido: use de 3 a 20 letras ou números.`);
        codes[k] = c2;
      }
      if (items.some((x) => x.id !== p.id && x.active !== false && x.label.toLowerCase() === label.toLowerCase())) throw new AppError('Já existe um item ativo com esta descrição.');
      if (code && items.some((x) => x.id !== p.id && x.active !== false && x.code === code)) throw new AppError('Já existe um item ativo com este código.');
      let it = p.id ? items.find((x) => x.id === p.id) : null;
      if (p.id && !it) throw new AppError('Item não encontrado.', 404);
      const created = !it;
      if (!it) { it = { id: `${kind === 'footwear' ? 'cal' : 'uni'}_${randomId(4)}`, kind, createdAt: now() }; items.push(it); }
      else if (it.kind !== kind) throw new AppError('Não é possível mudar um item de calçado para uniforme. Crie um item novo.');
      const before = { ...it };
      Object.assign(it, {
        label, short: String(p.short || '').trim().slice(0, 40) || label, code, codes, teams: Array.isArray(p.teams) ? p.teams.filter((id) => isStaff(repo.get('users', id))) : (it.teams || []), brand: String(p.brand ?? it.brand ?? '').trim().slice(0, 40), desc: String(p.desc ?? it.desc ?? '').trim().slice(0, 200), price: Math.round(price * 100) / 100, size, active: p.active !== false, updatedAt: now(), updatedByName: user.name,
        ...(kind === 'footwear' ? { type: p.type === 'bota' ? 'bota' : 'sapato', special: !!p.special } : { access: ['all', 'coord', 'off'].includes(p.access) ? p.access : (it.access || 'all'), color: /^#[0-9a-fA-F]{6}$/.test(p.color || '') ? p.color : (it.color || '#5B6472'), kitQty: Math.max(0, Math.min(10, Math.round(Number(p.kitQty ?? it.kitQty ?? 0)) || 0)) }),
      });
      saveCatalog({ items, contract: c.contract });
      const priceNote = !created && before.price !== it.price ? ` · preço ${before.price ?? 0} → ${it.price}` : '';
      audit(user, created ? 'Item do catálogo criado' : 'Item do catálogo alterado', `${it.label}${it.code ? ` · código ${it.code}` : ''}${Object.keys(it.codes || {}).length ? ` · ${Object.keys(it.codes).length} códigos por tamanho` : ''} · R$ ${it.price.toFixed(2)}${priceNote}${it.active ? '' : ' · inativo'}`);
      return { item: it, catalog: catalog() };
    },
    async deleteCatalogItem(user, { id }) {
      requireCatalog(user);
      const c = catalog(); const it = c.items.find((x) => x.id === id);
      if (!it) throw new AppError('Item não encontrado.', 404);
      const used = repo.all('requests').some((r) => (r.items || []).some((i) => itemKey(i) === id)) || repo.all('users').some((u) => u.footwearModel === id);
      if (it.active !== false && c.items.filter((x) => x.kind === it.kind && x.active !== false && x.id !== id).length === 0) throw new AppError(`Mantenha pelo menos um ${it.kind === 'footwear' ? 'calçado' : 'uniforme'} ativo.`);
      let items;
      if (used) items = c.items.map((x) => (x.id === id ? { ...x, active: false, updatedAt: now(), updatedByName: user.name } : x));
      else items = c.items.filter((x) => x.id !== id);
      saveCatalog({ items, contract: c.contract });
      audit(user, used ? 'Item do catálogo arquivado' : 'Item do catálogo excluído', `${it.label}${used ? ' · já usado em pedidos, fica no histórico' : ''}`);
      return { archived: used };
    },
    async saveContract(user, p) {
      requireCatalog(user);
      const c = catalog();
      const num = String(p.number || '').trim().slice(0, 40);
      if (!num) throw new AppError('Informe o número do contrato.');
      const start = p.start ? Number(p.start) : null, end = p.end ? Number(p.end) : null;
      if (start && end && end < start) throw new AppError('O fim da vigência é antes do início.');
      const contract = { number: num, supplier: String(p.supplier || '').trim().slice(0, 80), start, end, note: String(p.note || '').trim().slice(0, 300), updatedAt: now(), updatedByName: user.name };
      saveCatalog({ items: c.items, contract });
      audit(user, 'Contrato vigente atualizado', `${num}${contract.supplier ? ` · ${contract.supplier}` : ''}${end ? ` · até ${fmtD(end)}` : ''}`);
      return { contract };
    },

    // ---------- Campanha de atualização de dados (antes de cada remessa) ----------
    async openCampaign(user, { title, deadline, note, teamId }) {
      requireStaff(user);
      const d = Number(deadline);
      if (!(d > now())) throw new AppError('Escolha uma data limite no futuro.');
      const scope = user.role === 'admin' ? user.id : (teamId && teamId !== 'all' ? teamId : 'all');
      if (scope !== 'all') { const o = repo.get('users', scope); if (!o || !isStaff(o)) throw new AppError('Time inválido.'); }
      const name = String(title || '').trim().slice(0, 80) || `Remessa de uniformes · ${new Date(now()).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}`;
      const yr = new Date(now()).getFullYear();
      const code = `REM-${yr}-${String(repo.all('campaigns').filter((x) => new Date(x.createdAt).getFullYear() === yr).length + 1).padStart(2, '0')}`;
      const c = { id: randomId(8), code, title: name, note: String(note || '').trim().slice(0, 300), deadline: d, teamId: scope, teamName: scope === 'all' ? 'Todos os times' : repo.get('users', scope).name, status: 'open', createdAt: now(), by: user.id, byName: user.name, termsVersion: TERMS_VERSION };
      repo.put('campaigns', c);
      const people = repo.all('users').filter((u) => u.role === 'requester' && u.active !== false && (scope === 'all' || u.ownerId === scope) && (user.role === 'manager' || u.ownerId === user.id));
      people.forEach((u) => notify(u.id, `Nova remessa de uniformes: confira seus tamanhos e assine a confirmação até ${fmtD(d)}.`, null, { kind: 'campaign', campaignId: c.id, reason: c.note || null }));
      audit(user, 'Campanha de atualização aberta', `${name} · até ${fmtD(d)} · ${people.length} colaborador(es) avisados`);
      return { campaign: c, notified: people.length };
    },
    async remindCampaign(user, { id }) {
      requireStaff(user);
      const c = repo.get('campaigns', id); if (!c) throw new AppError('Campanha não encontrada.', 404);
      if (c.status !== 'open') throw new AppError('A campanha já foi encerrada.');
      const done = new Set(repo.all('confirmations').filter((x) => x.campaignId === id).map((x) => x.userId));
      const people = repo.all('users').filter((u) => u.role === 'requester' && u.active !== false && (c.teamId === 'all' || u.ownerId === c.teamId) && (user.role === 'manager' || u.ownerId === user.id) && !done.has(u.id));
      people.forEach((u) => notify(u.id, `Lembrete: confirme seus tamanhos e assine para a remessa até ${fmtD(c.deadline)}.`, null, { kind: 'campaign', campaignId: c.id }));
      audit(user, 'Lembrete de campanha enviado', `${c.title} · ${people.length} pendente(s)`);
      return { notified: people.length };
    },
    // nº do pedido SAP da remessa (aparece no relatório e nas etiquetas de uniforme)
    async setCampaignOrder(user, { id, sapOrder }) {
      requireStaff(user);
      const c = repo.get('campaigns', id); if (!c) throw new AppError('Campanha não encontrada.', 404);
      if (user.role === 'admin' && c.teamId !== user.id) throw new AppError('Só o gestor altera uma campanha de todos os times.', 403);
      const order = String(sapOrder || '').trim().toUpperCase();
      if (order && !/^[A-Z0-9]{10}$/.test(order)) throw new AppError('O número do pedido SAP deve ter exatamente 10 caracteres (letras ou números).');
      c.sapOrder = order || null; if (c.report) c.report = { ...c.report, sapOrder: c.sapOrder };
      repo.put('campaigns', c);
      audit(user, 'Pedido SAP da remessa', `${c.code || c.title} · ${order || 'removido'}`);
      return { campaign: c };
    },
    async closeCampaign(user, { id }) {
      requireStaff(user);
      const c = repo.get('campaigns', id); if (!c) throw new AppError('Campanha não encontrada.', 404);
      if (user.role === 'admin' && c.teamId !== user.id) throw new AppError('Só o gestor pode encerrar uma campanha de todos os times.', 403);
      c.status = 'closed'; c.closedAt = now(); c.closedBy = user.id; c.closedByName = user.name;
      // o relatório da remessa fecha junto com a lista de assinaturas: quantidades e preços ficam congelados
      c.report = { ...shipmentReport({ ...c, report: null }, repo.all('confirmations')), frozen: true, closedAt: c.closedAt, closedByName: user.name };
      repo.put('campaigns', c);
      audit(user, 'Campanha e relatório da remessa encerrados', `${c.title} · ${repo.all('confirmations').filter((x) => x.campaignId === id).length} assinatura(s)`);
      return { campaign: c };
    },
    // apagar uma remessa (campanha): some das telas e dos documentos, as assinaturas dela são removidas e o uniforme destrava
    async deleteCampaign(user, { id }) {
      requireStaff(user);
      const c = repo.get('campaigns', id); if (!c || c.status === 'deleted') throw new AppError('Remessa não encontrada.', 404);
      if (user.role === 'admin' && c.teamId !== user.id) throw new AppError('Só o gestor apaga uma remessa de todos os times.', 403);
      const confs = repo.all('confirmations').filter((x) => x.campaignId === id);
      for (const x of confs) {
        if (x.signatureId) repo.del('photos', x.signatureId);
        repo.del('confirmations', x.id);
        const u = repo.get('users', x.userId);
        if (u && u.uniformLock?.campaignId === id) { u.uniformLock = null; repo.put('users', u); }
      }
      c.status = 'deleted'; c.deletedAt = now(); c.deletedBy = user.id; c.deletedByName = user.name;
      repo.put('campaigns', c);
      audit(user, 'Remessa apagada', `${c.code || ''} ${c.title} · ${confs.length} assinatura(s) removida(s)`);
      return { removed: confs.length };
    },
    // Confirmação dos dados com as duas declarações e a assinatura (pelo próprio colaborador ou no modo recenseador)
    async confirmData(user, p) {
      let target = user;
      const byStaff = p.userId && p.userId !== user.id;
      if (byStaff) { target = repo.get('users', p.userId); requireManage(user, target); }
      else if (user.role !== 'requester') throw new AppError('Use o modo recenseador para registrar os dados de um colaborador.');
      const c = p.campaignId ? repo.get('campaigns', p.campaignId) : null;
      if (p.campaignId && (!c || c.status !== 'open')) throw new AppError('Esta campanha já foi encerrada.');
      if (c && !(c.teamId === 'all' || c.teamId === target.ownerId)) throw new AppError('Esta campanha não é do time deste colaborador.');
      const cid = c ? `${c.id}_${target.id}` : null;
      if (c && !byStaff && repo.get('confirmations', cid)) throw new AppError('Você já confirmou os dados desta remessa. Para corrigir, fale com o seu ADM.', 409);
      // dados cadastrais (linha e turno só a gestão altera)
      if (byStaff) {
        if (p.sector !== undefined) target.sector = String(p.sector || '').trim().slice(0, 60);
        if (p.shift !== undefined) target.shift = String(p.shift || '').trim().slice(0, 20);
      }
      const before = target.sizes || {};
      const after = cleanSizes(p.sizes || {}, before);
      const diff = sizeDiff(before, after);
      if (p.footwearModel !== undefined) { if (p.footwearModel && !footwearById(p.footwearModel)) throw new AppError('Modelo de calçado inválido.'); target.footwearModel = p.footwearModel || null; }
      if (p.workTeam !== undefined) target.workTeam = String(p.workTeam || '').trim().slice(0, 60);
      if (c) {
        const miss = [!after.shirt && 'camiseta', !after.pants && 'calça', !target.workTeam && 'time'].filter(Boolean);
        if (miss.length) throw new AppError(`Preencha antes de assinar: ${miss.join(', ')}.`);
        if (!p.acceptLock || !p.acceptData) throw new AppError('Leia e aceite as duas declarações antes de assinar.');
        var kit = {};
        for (const it of uniformsFor(target)) { const q = Math.round(Number(p.kit?.[it.id] || 0)); if (q < 0 || q > 10) throw new AppError(`Quantidade de ${it.label.toLowerCase()} deve ser de 0 a 10.`); if (q) kit[it.id] = q; }
        if (!Object.keys(kit).length) throw new AppError('Informe as peças de uniforme que você usa nesta remessa.');
        const st = settings(), kitTot = (k) => Object.entries(kit).filter(([id]) => itemById(id)?.size === k).reduce((a, [, q]) => a + q, 0);
        if (kitTot('shirt') > st.maxShirtsPerRequest) throw new AppError(`No máximo ${st.maxShirtsPerRequest} camiseta${st.maxShirtsPerRequest === 1 ? '' : 's'} por colaborador na remessa.`);
        if (kitTot('pants') > st.maxPantsPerRequest) throw new AppError(`No máximo ${st.maxPantsPerRequest} calça${st.maxPantsPerRequest === 1 ? '' : 's'} por colaborador na remessa.`);
        const sig = String(p.signature || '');
        if (!/^data:image\/(png|jpeg|svg\+xml)[;,]/.test(sig) || sig.length < 200) throw new AppError('Falta a assinatura do colaborador.');
        if (sig.length > 200000) throw new AppError('A assinatura ficou grande demais. Limpe e assine de novo.');
      }
      if (diff.length) {
        target.sizes = after; target.sizesUpdatedAt = now();
        repo.put('sizeChanges', { id: randomId(8), userId: target.id, userName: target.name, matricula: target.matricula, teamId: target.ownerId || null, by: user.id, byName: user.name, before, after, diff, at: now() });
        const who = byStaff ? `${user.name} (recenseamento de ${target.name})` : target.name;
        notifyStaff(user, target.ownerId, `${who} alterou tamanhos: ${diff.join(' · ')}`, null, { kind: 'size', userRef: target.id });
      }
      let conf = null;
      if (c) {
        const prev = repo.get('confirmations', cid);
        if (prev?.signatureId) repo.del('photos', prev.signatureId);
        const sigId = randomId(10);
        repo.put('photos', { id: sigId, requestId: cid, userId: target.id, teamId: target.ownerId || null, kind: 'signature', data: p.signature, at: now() });
        conf = {
          id: cid, campaignId: c.id, campaignTitle: c.title, userId: target.id, userName: target.name, matricula: target.matricula, teamId: target.ownerId || null, teamName: target.ownerName || '',
          sector: target.sector || '', shift: target.shift || '', workTeam: target.workTeam || '', sizes: after, footwearModel: target.footwearModel,
          kit, signatureId: sigId, termsVersion: TERMS_VERSION, acceptLock: true, acceptData: true, at: now(),
          collectedBy: user.id, collectedByName: user.name, mode: byStaff ? 'census' : 'self',
        };
        repo.put('confirmations', conf);
        target.uniformLock = { campaignId: c.id, at: now() }; target.uniformKit = kit;
        if (byStaff) notify(target.id, `${user.name} registrou e você assinou a confirmação dos seus tamanhos para “${c.title}”.`, null, { kind: 'campaign', campaignId: c.id });
      }
      repo.put('users', target);
      audit(user, c ? 'Dados confirmados e assinados' : 'Dados atualizados (recenseamento)', `${target.name}${c ? ` · ${c.title}` : ''}${byStaff ? ` · coletado por ${user.name}` : ''}${diff.length ? ` · ${diff.join(' · ')}` : ''}`);
      return { user: publicUser(target), confirmation: conf, changed: diff.length > 0 };
    },
    // a gestão desfaz uma assinatura (para o colaborador corrigir e assinar de novo)
    async undoConfirmation(user, { id }) {
      requireStaff(user);
      const x = repo.get('confirmations', id); if (!x) throw new AppError('Assinatura não encontrada.', 404);
      if (!(user.role === 'manager' || x.teamId === user.id)) throw new AppError('Este colaborador não é do seu time.', 403);
      if (x.signatureId) repo.del('photos', x.signatureId);
      repo.del('confirmations', id);
      const u = repo.get('users', x.userId);
      if (u && u.uniformLock?.campaignId === x.campaignId) { u.uniformLock = null; repo.put('users', u); }
      if (u) notify(u.id, `Sua confirmação para “${x.campaignTitle}” foi reaberta pela gestão. Confira os tamanhos e assine de novo.`, null, { kind: 'campaign', campaignId: x.campaignId });
      audit(user, 'Assinatura desfeita', `${x.userName} · ${x.campaignTitle}`);
      return { ok: true };
    },

    async saveUser(user, p) {
      requireStaff(user);
      const name = String(p.name || '').trim();
      const matricula = String(p.matricula || '').trim();
      if (name.length < 3) throw new AppError('Informe o nome completo.');
      if (!/^[A-Za-z0-9._-]{3,20}$/.test(matricula)) throw new AppError('Matrícula deve ter de 3 a 20 letras ou números.');
      let u = p.id ? repo.get('users', p.id) : null;
      if (p.id && !u) throw new AppError('Cadastro não encontrado.', 404);
      if (u && u.id !== user.id) requireManage(user, u);
      let role = ROLES.includes(p.role) ? p.role : 'requester';
      if (user.role === 'admin') role = u && u.id === user.id ? 'admin' : 'requester';
      if (repo.all('users').some((x) => x.matricula === matricula && x.id !== p.id)) throw new AppError('Já existe um cadastro com esta matrícula.');
      if (u && u.id === user.id && role !== user.role) throw new AppError('Você não pode mudar o seu próprio nível de acesso.');
      let owner;
      if (user.role === 'admin') owner = u && u.id === user.id ? repo.get('users', u.ownerId) : user;
      else if (role === 'requester') {
        const wanted = p.ownerId === undefined ? (u ? u.ownerId : null) : p.ownerId;
        owner = wanted ? repo.get('users', wanted) : null;
        if (wanted && (!owner || !isStaff(owner))) throw new AppError('Responsável inválido.');
        if (!owner) owner = user;
      } else owner = u ? (repo.get('users', u.ownerId) || user) : user;
      const ownerId = owner ? owner.id : null;
      let temp = null, created = false;
      if (!u) {
        created = true;
        const given = String(p.password || '');
        if (given) validatePassword(given); else temp = tempPassword();
        u = { id: randomId(10), createdAt: now(), createdBy: user.id, mustChangePassword: given ? p.requireChange !== false : true, passwordHash: await mkHash(given || temp), sizes: {} };
      } else if (p.password) {
        validatePassword(p.password);
        u.passwordHash = await mkHash(p.password); u.mustChangePassword = p.requireChange !== false; u.lockedUntil = null; u.failedAttempts = 0;
      }
      const ownerChanged = !created && (u.ownerId || null) !== ownerId;
      Object.assign(u, {
        name, matricula, role, sector: String(p.sector || '').slice(0, 60), workTeam: String(p.workTeam ?? u.workTeam ?? '').trim().slice(0, 60), shift: String(p.shift || '').slice(0, 20), active: p.active !== false,
        ownerId, ownerRole: owner ? owner.role : null, ownerName: owner ? owner.name : null,
      });
      repo.put('users', u);
      if (ownerChanged && role === 'requester') {
        ['requests', 'photos', 'sizeChanges'].forEach((c) => repo.all(c).filter((x) => x.userId === u.id).forEach((x) => { x.teamId = ownerId; if (c === 'requests') x.teamName = owner?.name || ''; repo.put(c, x); }));
      }
      if (!created && role === 'admin') repo.all('users').filter((x) => x.ownerId === u.id && x.ownerName !== name).forEach((x) => { x.ownerName = name; repo.put('users', x); });
      if (p.sizes && role === 'requester') {
        const before = u.sizes || {}; const after = cleanSizes(p.sizes, before); const diff = sizeDiff(before, after);
        if (diff.length) {
          u.sizes = after; u.sizesUpdatedAt = now(); repo.put('users', u);
          if (!created) {
            repo.put('sizeChanges', { id: randomId(8), userId: u.id, userName: u.name, matricula: u.matricula, teamId: ownerId, by: user.id, byName: user.name, before, after, diff, at: now() });
            notifyStaff(user, ownerId, `${user.name} alterou tamanhos de ${u.name}: ${diff.join(' · ')}`, null, { kind: 'size', userRef: u.id });
          }
        }
      }
      if (p.coordinator !== undefined && role === 'requester') { u.coordinator = !!p.coordinator; repo.put('users', u); }
      if (p.footwearModel !== undefined && role === 'requester') { u.footwearModel = footwearById(p.footwearModel) ? p.footwearModel : null; repo.put('users', u); }
      audit(user, created ? 'Cadastro criado' : 'Cadastro atualizado', `${name} · ${ROLE_LABEL[role]} · matrícula ${matricula}${owner && role === 'requester' ? ` · time de ${owner.name}` : ''}${p.password ? ' · senha definida' : ''}`);
      return { user: publicUser(u), tempPassword: temp, ownerChanged };
    },

    // gestor: passa vários colaboradores de uma vez para outro ADM (ou para o próprio gestor)
    async transferUsers(user, { ids, ownerId }) {
      requireManager(user);
      const owner = ownerId ? repo.get('users', ownerId) : user;
      if (!owner || !isStaff(owner) || owner.active === false) throw new AppError('Escolha um ADM ativo para receber os colaboradores.');
      const list = [...new Set(ids || [])].map((id) => repo.get('users', id)).filter((u) => u && u.role === 'requester');
      if (!list.length) throw new AppError('Selecione ao menos um colaborador.');
      let moved = 0;
      for (const u of list) {
        if ((u.ownerId || null) === owner.id) continue;
        Object.assign(u, { ownerId: owner.id, ownerRole: owner.role, ownerName: owner.name });
        repo.put('users', u); moved++;
        // só os pedidos mudam de time: fotos e histórico de tamanhos não podem ser alterados pelas regras do banco
        repo.all('requests').filter((x) => x.userId === u.id).forEach((x) => { x.teamId = owner.id; x.teamName = owner.name; repo.put('requests', x); });
      }
      if (moved) audit(user, 'Colaboradores transferidos', `${moved} colaborador${moved === 1 ? '' : 'es'} para ${owner.role === 'admin' ? 'o time de ' : ''}${owner.name}`);
      return { moved, skipped: list.length - moved };
    },

    async resetPassword(user, { id }) {
      const u = repo.get('users', id); requireManage(user, u);
      const temp = tempPassword();
      u.passwordHash = await mkHash(temp); u.mustChangePassword = true; u.lockedUntil = null; u.failedAttempts = 0;
      repo.put('users', u);
      repo.all('sessions').filter((s) => s.userId === u.id).forEach((s) => repo.del('sessions', s.id));
      audit(user, 'Senha redefinida', `${u.name} · senha provisória gerada`);
      return { tempPassword: temp };
    },
    async setPassword(user, { id, password, requireChange }) {
      const u = repo.get('users', id); requireManage(user, u);
      validatePassword(password);
      u.passwordHash = await mkHash(password); u.mustChangePassword = !!requireChange; u.lockedUntil = null; u.failedAttempts = 0;
      repo.put('users', u);
      repo.all('sessions').filter((s) => s.userId === u.id).forEach((s) => repo.del('sessions', s.id));
      audit(user, 'Senha alterada pela gestão', u.name);
      return { ok: true };
    },
    async deleteUser(user, { id, password }) {
      if (id === user.id) throw new AppError('Você não pode excluir o próprio cadastro.');
      const u = repo.get('users', id); requireManage(user, u);
      await confirmPassword(user, password);
      repo.del('users', id);
      repo.all('sessions').filter((s) => s.userId === id).forEach((s) => repo.del('sessions', s.id));
      repo.all('requests').filter((r) => r.userId === id && ['pending_adm', 'appeal'].includes(r.status)).forEach((r) => {
        r.status = 'cancelled'; pushHistory(r, user, 'Cancelado', 'Cadastro do colaborador excluído', 'cancel'); repo.put('requests', r);
      });
      const moved = repo.all('users').filter((x) => x.ownerId === id);
      moved.forEach((x) => {
        Object.assign(x, { ownerId: user.id, ownerRole: user.role, ownerName: user.name }); repo.put('users', x);
        ['requests', 'photos', 'sizeChanges'].forEach((c) => repo.all(c).filter((r) => r.userId === x.id).forEach((r) => { r.teamId = user.id; if (c === 'requests') r.teamName = user.name; repo.put(c, r); }));
      });
      audit(user, 'Cadastro excluído', `${u.name} · ${ROLE_LABEL[u.role] || u.role} · matrícula ${u.matricula}${moved.length ? ` · ${moved.length} colaborador(es) passaram para ${user.name}` : ''}`);
      return { ok: true, moved: moved.length, deleted: u };
    },

    async deleteRecord(user, { id, password }) {
      const x = getReq(id); requireRecord(user, x);
      await confirmPassword(user, password);
      [...(x.photoIds || []), ...(x.docPhotoIds || [])].forEach((pid) => repo.del('photos', pid));
      repo.del('requests', id);
      audit(user, 'Pedido excluído', `${x.code} · ${x.userName} · ${STATUS[x.status] || x.status}`);
      return { ok: true };
    },

    // Reboot (fim dos testes): zera pedidos, fotos, assinaturas, remessas, avisos, auditoria e o sequencial.
    // NUNCA apaga colaboradores, catálogo, calçados ou parâmetros; nos cadastros só tira a trava/kit da remessa assinada.
    async reboot(user, { password }) {
      requireManager(user);
      await confirmPassword(user, password);
      const counts = {};
      REBOOT_COLLECTIONS.forEach((c) => { const all = repo.all(c); counts[c] = all.length; all.forEach((x) => repo.del(c, x.id)); });
      repo.all('users').forEach((u) => { if (u.uniformLock || u.uniformKit) { u.uniformLock = null; u.uniformKit = null; repo.put('users', u); } });
      const meta = repo.get('meta', 'counter') || { id: 'counter' }; meta.n = 0; repo.put('meta', meta);
      audit(user, 'Reboot do sistema', 'Históricos, auditoria, avisos e registros de teste zerados · colaboradores e catálogo mantidos');
      return { ok: true, counts };
    },

    // Libera espaço: apaga as fotos de pedidos encerrados há mais de N meses (o pedido continua no histórico)
    async purgePhotos(user, { months, password }) {
      requireManager(user);
      await confirmPassword(user, password);
      const m = Math.max(3, Math.round(Number(months) || 12));
      const limit = addMonths(now(), -m);
      let n = 0, reqs = 0;
      repo.all('requests').filter((r) => ['delivered', 'declined', 'cancelled'].includes(r.status) && (r.updatedAt || r.createdAt) < limit && ((r.photoIds || []).length || (r.docPhotoIds || []).length)).forEach((r) => {
        [...(r.photoIds || []), ...(r.docPhotoIds || [])].forEach((pid) => { repo.del('photos', pid); n++; });
        r.photosPurgedAt = now(); r.photoIds = []; r.docPhotoIds = []; repo.put('requests', r); reqs++;
      });
      audit(user, 'Fotos antigas apagadas', `${n} fotos de ${reqs} pedidos encerrados há mais de ${m} meses`);
      return { photos: n, requests: reqs };
    },

    async saveSettings(user, p) {
      requireManager(user);
      const cur = settings();
      const num = (k, min, max) => { if (p[k] === undefined || p[k] === '') return cur[k]; const v = Number(p[k]); if (!(v >= min && v <= max)) throw new AppError(`Valor fora do limite (${min} a ${max}).`); return v; };
      const next = {
        id: 'main',
        footwearIntervalMonths: num('footwearIntervalMonths', 1, 36), maxPhotos: num('maxPhotos', 1, 6), maxQtyPerPiece: num('maxQtyPerPiece', 1, 10), maxShirtsPerRequest: num('maxShirtsPerRequest', 1, 10), maxPantsPerRequest: num('maxPantsPerRequest', 1, 10),
        slaAdmDays: num('slaAdmDays', 1, 30), slaBuyerDays: num('slaBuyerDays', 1, 30), slaSapDays: num('slaSapDays', 1, 60), appealsAllowed: num('appealsAllowed', 0, 3), uniformShipmentDays: num('uniformShipmentDays', 1, 365),
        plantName: String(p.plantName ?? cur.plantName).slice(0, 60),
      };
      repo.put('settings', next);
      audit(user, 'Parâmetros atualizados', `Troca de calçado a cada ${next.footwearIntervalMonths} meses · até ${next.maxPhotos} fotos · ${next.maxQtyPerPiece} peças por item`);
      return { settings: settings() };
    },

    async readNotifications(user) {
      repo.all('notifications').filter((n) => (n.userId === user.id || (user.role === 'manager' && n.userId === MANAGERS_INBOX) || (user.role === 'buyer' && n.userId === BUYERS_INBOX)) && !n.read)
        .forEach((n) => { n.read = true; repo.put('notifications', n); });
      return { ok: true };
    },

    async exportBackup(user) {
      requireManager(user);
      const data = {};
      ['users', 'requests', 'sizeChanges', 'shipments', 'campaigns', 'confirmations', 'settings', 'audit', 'meta'].forEach((c) => (data[c] = repo.all(c).map((x) => { const { passwordHash, ...rest } = x; return rest; })));
      audit(user, 'Backup exportado', 'Sem fotos');
      return { backup: { version: 1, exportedAt: now(), data } };
    },
  };

  return {
    settings,
    async call(token, action, payload = {}) {
      const fn = actions[action];
      if (!fn) throw new AppError('Ação desconhecida.', 404);
      catalog(); // o catálogo pode ter mudado em outro aparelho
      if (action === 'login') return fn(payload);
      if (action === 'logout') return fn(null, payload, token);
      let user;
      if (resolveUser) {
        user = resolveUser();
        if (!user) throw new AppError('Sessão expirada. Entre novamente.', 401);
        if (user.active === false) throw new AppError('Acesso desativado. Procure o gestor.', 401);
      } else user = auth(token);
      if (user.mustChangePassword && !['changeOwnPassword', 'bootstrap'].includes(action)) throw new AppError('Troque sua senha provisória para continuar.', 403);
      return fn(user, payload);
    },
  };
}

// ---------- Demonstração ----------
function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// imagem ilustrativa (SVG) no lugar de uma foto real
export function demoPhoto(kind = 'shoe', seed = 1) {
  const tones = [['#5B6472', '#3A414C'], ['#6B5A4A', '#43382E'], ['#4B5563', '#2B3038']][seed % 3];
  const shapes = {
    shoe: `<path d="M70 250 C70 200 90 170 120 165 L190 160 C220 158 230 130 250 125 L300 120 C320 160 380 190 470 205 C520 213 540 240 540 262 L540 285 L70 285 Z" fill="${tones[0]}"/><path d="M70 285 L540 285 L540 300 L70 300 Z" fill="#1d2025"/><path d="M200 170 L300 135 M215 185 L310 150 M230 200 L320 166" stroke="#c9ccd2" stroke-width="6" stroke-linecap="round"/><path d="M380 205 C420 225 470 232 520 240" stroke="#9aa0a8" stroke-width="5" stroke-dasharray="10 8" fill="none"/><path d="M455 200 l20 30 l-12 6 z" fill="#2a2e35"/>`,
    shirt: `<path d="M210 80 L260 60 C280 85 330 85 350 60 L400 80 L470 140 L430 185 L400 160 L400 330 L210 330 L210 160 L180 185 L140 140 Z" fill="${tones[0]}"/><path d="M262 62 C285 95 325 95 348 62" stroke="#c9ccd2" stroke-width="5" fill="none"/><circle cx="350" cy="140" r="16" fill="#1F4FA3"/><path d="M250 250 l30 20 l-10 25" stroke="#2a2e35" stroke-width="5" fill="none"/>`,
    pants: `<path d="M230 60 L380 60 L400 330 L330 330 L305 150 L280 330 L210 330 Z" fill="${tones[0]}"/><path d="M230 60 L380 60 L382 80 L228 80 Z" fill="${tones[1]}"/><path d="M240 250 l25 10 M350 270 l20 -6" stroke="#c9ccd2" stroke-width="5"/>`,
    doc: `<rect x="200" y="60" width="210" height="270" rx="10" fill="#f4f5f7"/><path d="M230 110 H380 M230 140 H380 M230 170 H350 M230 200 H380 M230 230 H320" stroke="#9aa0a8" stroke-width="8" stroke-linecap="round"/><circle cx="360" cy="285" r="26" fill="none" stroke="#1F4FA3" stroke-width="6"/>`,
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8dde3"/><stop offset="1" stop-color="#aeb6bf"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><rect y="300" width="600" height="100" fill="#8e979f" opacity=".5"/>${shapes[kind] || shapes.shoe}<text x="20" y="384" font-family="Arial" font-size="18" fill="#3a414c">Foto ilustrativa · demonstração</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// assinatura ilustrativa (rabisco em SVG) para a demonstração
export function demoSignature(name = '', seed = 1) {
  const r = mulberry32(seed * 7919 + name.length);
  let x = 20, d = `M${x} ${60 + r() * 20}`;
  const parts = Math.max(5, Math.min(11, name.replace(/\s/g, '').length));
  for (let i = 0; i < parts; i++) { const nx = x + 26 + r() * 18; d += ` C${x + 8} ${10 + r() * 30} ${nx - 10} ${90 + r() * 30} ${nx} ${45 + r() * 40}`; x = nx; }
  d += ` M30 ${100 + r() * 8} Q${x / 2} ${88 + r() * 10} ${x + 10} ${96 + r() * 8}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(x + 30)} 130"><path d="${d}" fill="none" stroke="#0b1f4a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function seedDemo(repo, nowTs = Date.now()) {
  if (repo.all('users').length) return false;
  const rnd = mulberry32(2026);
  const s = { ...DEFAULT_SETTINGS };
  repo.put('settings', { id: 'main', ...s });
  const pw = await hashPassword('epi123');
  const mk = async (u, pass) => { const x = { id: randomId(10), active: true, createdAt: nowTs - 300 * DAY, mustChangePassword: false, passwordHash: pass, lastLoginAt: nowTs - Math.floor(rnd() * 6) * DAY, sizes: {}, ...u }; repo.put('users', x); return x; };
  const gestor = await mk({ name: 'Camila Rocha', matricula: '1001', role: 'manager', sector: 'Qualidade', shift: 'Administrativo' }, await hashPassword('gestor123'));
  const pwAdm = await hashPassword('adm123');
  const adm1 = await mk({ name: 'Marcos Tavares', matricula: '3001', role: 'admin', sector: 'Produção', shift: '1º Turno', ownerId: gestor.id, ownerRole: 'manager', ownerName: gestor.name }, pwAdm);
  const adm2 = await mk({ name: 'Simone Prado', matricula: '3002', role: 'admin', sector: 'Produção', shift: '2º Turno', ownerId: gestor.id, ownerRole: 'manager', ownerName: gestor.name }, pwAdm);
  const buyer = await mk({ name: 'Renata Lopes', matricula: '4001', role: 'buyer', sector: 'Suprimentos', shift: 'Administrativo', ownerId: gestor.id, ownerRole: 'manager', ownerName: gestor.name }, await hashPassword('compra123'));
  const people = [
    ['Ana Beatriz Souza', 'Refrigeradores · L1', 0, '36', 'P', '38', 'sapato_antiestatico'], ['Bruno Henrique Lima', 'Refrigeradores · L1', 0, '42', 'G', '44', 'botina_elastico'],
    ['Carlos Eduardo Pinto', 'Refrigeradores · L2', 0, '41', 'GG', '46', 'sapato_vaqueta'], ['Daniela Ferreira', 'Lavadoras · L3', 0, '37', 'M', '40', 'sapato_antiestatico'],
    ['Eduardo Martins', 'Lavadoras · L3', 1, '43', 'XG', '48', 'bota_estival'], ['Fernanda Alves', 'Fogões · L4', 1, '35', 'P', '36', 'sapato_vaqueta'],
    ['Gabriel Oliveira', 'Fogões · L4', 1, '44', 'G', '44', 'botina_elastico'], ['Helena Costa', 'Inspeção Final', 1, '38', 'M', '40', 'sapato_antiestatico'],
    ['Igor Nascimento', 'Logística', 2, '40', 'G', '42', 'botina_elastico'], ['Juliana Ribeiro', 'Logística', 2, '36', 'P', '38', 'sapato_vaqueta'],
    ['Lucas Cardoso', 'Lavadoras · L3', 0, '39', 'M', '42', 'sapato_antiestatico'], ['Mariana Teixeira', 'Inspeção Final', 1, '37', SPECIAL, '40', 'sapato_vaqueta'],
    ['Otávio Barbosa', 'Fogões · L4', 2, '45', 'XGG', '54', 'botina_elastico'], ['Priscila Andrade', 'Refrigeradores · L2', 0, '38', 'M', '40', 'sapato_cadarco'],
  ];
  const owners = [adm1, adm2, gestor];
  const shifts = ['1º Turno', '2º Turno', '3º Turno'];
  const users = [];
  for (const [i, [name, sector, team, shoe, shirt, pants, model]] of people.entries()) {
    const o = owners[team];
    users.push(await mk({
      name, matricula: String(2001 + i), role: 'requester', sector, shift: shifts[team], ownerId: o.id, ownerRole: o.role, ownerName: o.name, createdBy: o.id,
      sizes: { shoe, shoeNote: '', shirt, shirtNote: shirt === SPECIAL ? 'Modelagem feminina, busto 104 cm' : '', pants, pantsNote: '' }, sizesUpdatedAt: nowTs - 200 * DAY, footwearModel: model, workTeam: i === 9 || i === 12 ? '' : ['Montagem A', 'Montagem B', 'Pintura', 'Expedição'][i % 4],
    }, pw));
  }
  const first = await mk({ name: 'Paulo Vieira', matricula: '2015', role: 'requester', sector: 'Logística', shift: '1º Turno', ownerId: adm1.id, ownerRole: 'admin', ownerName: adm1.name, mustChangePassword: true, createdAt: nowTs - 2 * DAY, lastLoginAt: null }, await hashPassword('troca4821'));

  const year = new Date(nowTs).getFullYear();
  let counter = 0;
  const H = (at, by, action, note, kind) => ({ at, by: by.id, byName: by.name, role: by.role, action, note: note || '', kind });
  const photoFor = (r, kind, k) => { const id = randomId(10); repo.put('photos', { id, requestId: r.id, userId: r.userId, teamId: r.teamId, kind: k || 'epi', data: demoPhoto(kind, counter + id.charCodeAt(0)), at: r.createdAt }); return id; };
  const justs = {
    footwear: ['O solado do meu sapato descolou na ponta e entra óleo da linha quando chove.', 'A biqueira está aparecendo pelo couro rasgado do lado direito.', 'Meu calçado ficou com o solado liso e escorreguei duas vezes perto do posto de pintura.', 'Rasgou a costura do cano da bota e está machucando o tornozelo.'],
    uniform: ['A calça rasgou no joelho durante a troca de molde e ficou sem condições de uso.', 'As camisetas desbotaram e estão com furos por causa dos respingos de produto químico.', 'Mudei de setor e preciso de mais uma calça para o revezamento da semana.'],
  };
  const mkReq = ({ u, kind, status, ageDays, extraordinary, qty, model, special, buyerDecline, admDecline, appeal, noPhotos, just, declineNote }) => {
    counter++;
    const created = nowTs - ageDays * DAY - Math.floor(rnd() * 8) * 3600000;
    const o = owners.find((x) => x.id === u.ownerId) || gestor;
    const sz = u.sizes;
    const items = kind === 'footwear'
      ? [{ piece: 'footwear', model: model || u.footwearModel, label: footwearById(model || u.footwearModel).label, size: sz.shoe, sizeNote: '', qty: 1, sapItem: null, unitPrice: footwearById(model || u.footwearModel).price, itemCode: codeFor(footwearById(model || u.footwearModel), sz.shoe) }]
      : Object.entries(qty || { calca: 1 }).map(([piece, q]) => { const it = itemById(piece); return { piece, label: it.label, size: it.size === 'pants' ? sz.pants : sz.shirt, sizeNote: it.size === 'pants' ? '' : sz.shirtNote || '', qty: q, sapItem: null, unitPrice: it.price, itemCode: codeFor(it, it.size === 'pants' ? sz.pants : sz.shirt) }; });
    const r = {
      id: randomId(10), code: '', kind, userId: u.id, userName: u.name, matricula: u.matricula, sector: u.sector, shift: u.shift, workTeam: u.workTeam || '',
      teamId: u.ownerId, teamName: u.ownerName, requestedBy: u.id, requestedByName: u.name, items, extraordinary: kind === 'uniform' || !!extraordinary,
      extraReason: kind === 'uniform' ? 'Uniforme: todo pedido é extraordinário' : extraordinary ? 'Troca antes do prazo' : '',
      justification: justs[kind][Math.floor(rnd() * justs[kind].length)], special: null, photoIds: [], docPhotoIds: [], status: 'pending_adm',
      protocol: null, sapOrder: null, appealCount: 0, createdAt: created, updatedAt: created, source: 'app', history: [],
    };
    r.code = requestCode(r, u, u, created, counter);
    const ph = kind === 'footwear' ? 'shoe' : (itemById(items[0].piece)?.size === 'pants' ? 'pants' : 'shirt');
    if (!noPhotos) r.photoIds = [photoFor(r, ph), ...(rnd() < 0.5 ? [photoFor(r, ph)] : [])];
    if (just) r.justification = just;
    if (special === 'photo') { r.special = { mode: 'photo' }; r.docPhotoIds = [photoFor(r, 'doc', 'doc')]; }
    if (special === 'declaration') r.special = { mode: 'declaration', text: DECLARATION_TEXT, at: created };
    r.history.push(H(created, u, 'Solicitado', r.extraordinary ? 'Solicitação extraordinária' : 'Troca no prazo', 'request'));
    const order = ['pending_adm', 'buyer', 'approved', 'ordered', 'ready', 'delivered'];
    const reach = admDecline ? 0 : buyerDecline ? 1 : order.indexOf(status === 'declined' || status === 'appeal' ? 'buyer' : status);
    let t = created;
    const step = () => (t = Math.min(t + (0.3 + rnd() * 1.6) * DAY, nowTs - 3600000));
    if (admDecline) {
      step(); r.status = 'declined'; r.declinedBy = 'adm'; r.decisionNote = declineNote || 'O número informado no perfil é diferente do último calçado retirado. Confirme o tamanho no perfil e peça de novo.'; r.decidedAt = t; r.decidedByName = o.name;
      r.history.push(H(t, o, 'Recusado pelo ADM', r.decisionNote, 'decline'));
    }
    if (reach >= 1) { step(); r.protocol = productCodeText(r) || null; r.admAt = t; r.admBy = o.id; r.admByName = o.name; r.status = 'buyer'; r.history.push(H(t, o, 'Requisição registrada', r.protocol ? `Código do produto ${r.protocol}` : '', 'adm')); }
    if (buyerDecline) {
      step(); Object.assign(r, { status: 'declined', declinedBy: 'buyer', buyerAt: t, buyerId: buyer.id, buyerName: buyer.name, buyerDecision: 'decline', decisionNote: declineNote || 'As fotos mostram desgaste normal para o tempo de uso. O calçado ainda protege; aguarde a troca no prazo.', decidedAt: t, decidedByName: buyer.name });
      r.buyerNote = r.decisionNote; r.history.push(H(t, buyer, 'Recusado pelo comprador', r.decisionNote, 'decline'));
      if (appeal) { t += 0.5 * DAY; r.status = 'appeal'; r.appealCount = 1; r.appealText = 'A foto não mostra bem, mas a sola está soltando na parte de trás e o ADM viu pessoalmente no posto.'; r.appealAt = t; r.history.push(H(t, u, 'Solicitação de recurso', r.appealText, 'appeal')); }
    }
    if (reach >= 2) { step(); Object.assign(r, { status: 'approved', buyerAt: t, buyerId: buyer.id, buyerName: buyer.name, buyerDecision: 'approve', buyerNote: '' }); r.history.push(H(t, buyer, 'Aprovado pelo comprador', '', 'approve')); }
    if (reach >= 3) {
      step(); r.status = 'ordered'; r.orderedAt = t; r.orderedByName = gestor.name; r.sapOrder = `45${String(10000000 + Math.floor(rnd() * 89999999)).slice(0, 8)}`;
      r.items = r.items.map((it) => ({ ...it, sapItem: `1000${String(100000 + Math.floor(rnd() * 899999))}` }));
      r.history.push(H(t, gestor, 'Pedido SAP emitido', `Pedido ${r.sapOrder} · item ${r.items.map((i) => i.sapItem).join(', ')}`, 'sap'));
    }
    if (reach >= 4) { step(); r.status = 'ready'; r.readyAt = t; r.history.push(H(t, o, 'Disponível para retirada', '', 'ready')); }
    if (reach >= 5) { step(); r.status = 'delivered'; r.deliveredAt = Math.min(t, nowTs - 3600000); r.receivedAt = r.deliveredAt; r.history.push(H(r.deliveredAt, o, 'Retirada registrada', '', 'delivered')); }
    r.updatedAt = Math.min(t, nowTs);
    repo.put('requests', r);
    return r;
  };
  // histórico: última troca de calçado de cada um (espalhada nos últimos ~8 meses)
  const lastPick = [40, 150, 192, 95, 200, 30, 120, 170, 60, 182, 15, 110, 210, 75];
  users.forEach((u, i) => {
    if (i === 6 || i === 13) { mkReq({ u, kind: 'footwear', status: 'delivered', ageDays: lastPick[i] + 9, special: 'declaration' }); return; }
    mkReq({ u, kind: 'footwear', status: 'delivered', ageDays: lastPick[i] + 9 });
    if (i % 4 === 0) mkReq({ u, kind: 'uniform', status: 'delivered', ageDays: 70 + i * 3, qty: { camiseta: 2 } });
  });
  // histórico de um ano para as análises do comprador (sem fotos, para a demonstração caber no navegador)
  const histJust = {
    footwear: ['Solado descolou na ponta e entra óleo.', 'Sola lisa, escorreguei perto da pintura.', 'Costura do cano rasgou e machuca o tornozelo.', 'Biqueira aparecendo pelo couro rasgado.', 'Desgaste do solado depois de muitos meses de uso.', 'Calçado apertado, mudei o número e machuca no fim do turno.', 'Perdi um pé do sapato na mudança de armário.', 'Respingo de produto químico abriu furo na lateral.'],
    uniform: ['Camiseta furada por respingos de produto químico.', 'Calça rasgou no joelho na troca de molde.', 'Camisetas desbotadas e com furos.', 'Mudei de setor e preciso de camiseta da nova função.', 'Entrei na brigada de incêndio e preciso da camiseta vermelha.', 'Calça ficou larga, mudei o tamanho.', 'Uniforme gasto pelo uso diário.'],
  };
  const declines = ['As fotos não mostram o defeito com nitidez. Envie fotos mais próximas.', 'Desgaste normal para o tempo de uso, ainda em condição de uso. Aguarde a troca no prazo.', 'Tamanho do pedido diferente do cadastro. Atualize o perfil.', 'Pedido duplicado: já recebeu este item há pouco tempo.', 'Justificativa sem detalhes suficientes sobre o problema.'];
  const uniPick = () => { const r0 = rnd(); return r0 < 0.4 ? { camiseta: 1 + Math.floor(rnd() * 2) } : r0 < 0.6 ? { calca: 1 + Math.floor(rnd() * 2) } : r0 < 0.75 ? { camiseta_brigadista: 1 } : r0 < 0.85 ? { camiseta_coordenador: 1 } : { camiseta: 1, calca: 1 }; };
  for (let k = 0; k < 46; k++) {
    const i = Math.floor(rnd() * users.length); const u = users[i];
    const isFoot = rnd() < 0.45;
    const age = isFoot ? lastPick[i] + 25 + Math.floor(rnd() * 160) : 20 + Math.floor(rnd() * 340);
    const declined = rnd() < 0.18;
    mkReq({ u, kind: isFoot ? 'footwear' : 'uniform', status: declined ? 'declined' : 'delivered', ageDays: age, extraordinary: isFoot && rnd() < 0.4, qty: isFoot ? undefined : uniPick(), noPhotos: true,
      just: histJust[isFoot ? 'footwear' : 'uniform'][Math.floor(rnd() * histJust[isFoot ? 'footwear' : 'uniform'].length)], buyerDecline: declined && rnd() < 0.7, admDecline: declined && rnd() >= 0.7 ? true : undefined, declineNote: declined ? declines[Math.floor(rnd() * declines.length)] : undefined });
  }
  // fluxo atual
  mkReq({ u: users[4], kind: 'footwear', status: 'pending_adm', ageDays: 0.2 });
  mkReq({ u: users[11], kind: 'uniform', status: 'pending_adm', ageDays: 3, qty: { camiseta: 2, calca: 1 } });
  mkReq({ u: users[6], kind: 'uniform', status: 'buyer', ageDays: 2, qty: { camiseta_brigadista: 2 } });
  mkReq({ u: users[0], kind: 'footwear', status: 'pending_adm', ageDays: 1, extraordinary: true });
  mkReq({ u: users[12], kind: 'footwear', status: 'buyer', ageDays: 2, special: undefined });
  mkReq({ u: users[9], kind: 'footwear', status: 'buyer', ageDays: 5 });
  mkReq({ u: users[2], kind: 'uniform', status: 'buyer', ageDays: 1.5, qty: { calca: 2 } });
  mkReq({ u: users[7], kind: 'footwear', status: 'approved', ageDays: 6 });
  mkReq({ u: users[1], kind: 'footwear', status: 'ordered', ageDays: 9 });
  mkReq({ u: users[3], kind: 'uniform', status: 'ready', ageDays: 12, qty: { camiseta: 3 } });
  mkReq({ u: users[10], kind: 'footwear', status: 'declined', ageDays: 8, extraordinary: true, buyerDecline: true, appeal: true });
  mkReq({ u: users[5], kind: 'footwear', status: 'declined', ageDays: 4, extraordinary: true, buyerDecline: true });
  mkReq({ u: users[8], kind: 'uniform', status: 'declined', ageDays: 15, admDecline: true, qty: { camiseta: 1 } });
  repo.put('meta', { id: 'counter', year, n: counter });
  repo.put('settings', { id: 'catalog', items: DEFAULT_CATALOG.items, contract: { number: 'CT-4600187/2026', supplier: 'Fornecedor de EPI e uniformes (exemplo)', start: nowTs - 210 * DAY, end: nowTs + 155 * DAY, note: 'Reajuste anual previsto no aniversário do contrato.' } });
  repo.put('shipments', { id: randomId(8), at: nowTs - 62 * DAY, note: 'Remessa do trimestre', by: gestor.id, byName: gestor.name, delivered: 3, createdAt: nowTs - 62 * DAY });
  repo.put('shipments', { id: randomId(8), at: nowTs - 155 * DAY, note: '', by: gestor.id, byName: gestor.name, delivered: 5, createdAt: nowTs - 155 * DAY });
  // alterações de tamanho recentes
  const chg = [[users[3], 'pants', '40', '42', 1], [users[11], 'shirt', 'M', SPECIAL, 3]];
  chg.forEach(([u, k, from, to, d]) => {
    const before = { ...u.sizes, [k]: from, [`${k}Note`]: '' }; const after = { ...u.sizes };
    const diff = sizeDiff(before, after);
    repo.put('sizeChanges', { id: randomId(8), userId: u.id, userName: u.name, matricula: u.matricula, teamId: u.ownerId, by: u.id, byName: u.name, before, after, diff, at: nowTs - d * DAY });
    repo.put('notifications', { id: randomId(8), userId: MANAGERS_INBOX, text: `${u.name} alterou tamanhos: ${diff.join(' · ')}`, requestId: null, at: nowTs - d * DAY, read: false, kind: 'size', userRef: u.id });
  });
  // avisos do fluxo atual
  repo.all('requests').filter((r) => r.source === 'app').forEach((r) => {
    if (r.status === 'pending_adm') { const n = { text: `${r.userName} pediu ${itemsLabel(r)}${r.extraordinary ? ' · EXTRAORDINÁRIO' : ''}`, requestId: r.id, at: r.createdAt, read: false, kind: r.extraordinary ? 'extra' : 'new' }; repo.put('notifications', { id: randomId(8), userId: MANAGERS_INBOX, ...n }); if (r.teamId !== gestor.id) repo.put('notifications', { id: randomId(8), userId: r.teamId, ...n }); }
    if (r.status === 'buyer') repo.put('notifications', { id: randomId(8), userId: BUYERS_INBOX, text: `${r.userName}: ${itemsLabel(r)} · cód. produto ${productCodeText(r) || '—'}${r.extraordinary ? ' · EXTRAORDINÁRIO' : ''}`, requestId: r.id, at: r.admAt, read: false, kind: 'new' });
    if (r.status === 'appeal') { const n = { text: `${r.userName} pediu recurso do pedido ${r.code}.`, requestId: r.id, at: r.appealAt, read: false, kind: 'appeal', reason: r.appealText }; repo.put('notifications', { id: randomId(8), userId: MANAGERS_INBOX, ...n }); if (r.teamId !== gestor.id) repo.put('notifications', { id: randomId(8), userId: r.teamId, ...n }); }
    if (r.status === 'declined' && r.decidedAt > nowTs - 30 * DAY) repo.put('notifications', { id: randomId(8), userId: r.userId, text: `Pedido ${r.code} recusado ${r.declinedBy === 'buyer' ? 'pelo comprador' : 'pelo ADM'}.`, requestId: r.id, at: r.decidedAt, read: false, kind: 'declined', reason: r.decisionNote, decidedBy: r.decidedByName });
    if (r.status === 'ordered') repo.put('notifications', { id: randomId(8), userId: r.userId, text: `Pedido ${r.code}: pedido SAP ${r.sapOrder} · código do item ${r.items.map((i) => i.sapItem).join(', ')}.`, requestId: r.id, at: r.orderedAt, read: false, kind: 'sap' });
    if (r.status === 'ready') repo.put('notifications', { id: randomId(8), userId: r.userId, text: `Seu uniforme (${r.code}) está disponível para retirada.`, requestId: r.id, at: r.readyAt, read: false, kind: 'ready' });
  });
  // campanhas de atualização de dados: uma encerrada (remessa anterior) e uma aberta
  const sign = (c, u, at, mode) => {
    const cid = `${c.id}_${u.id}`, sigId = randomId(10);
    repo.put('photos', { id: sigId, requestId: cid, userId: u.id, teamId: u.ownerId, kind: 'signature', data: demoSignature(u.name, u.name.charCodeAt(0) + at % 97), at });
    const o = owners.find((x) => x.id === u.ownerId) || gestor;
    const kit = { camiseta: 3, calca: 2 }; if (u.name.length % 5 === 0) { kit.camiseta = 2; kit.camiseta_brigadista = 1; } if (u.name.length % 7 === 0) kit.camiseta_coordenador = 2;
    u.uniformKit = kit;
    repo.put('confirmations', { id: cid, campaignId: c.id, campaignTitle: c.title, userId: u.id, userName: u.name, matricula: u.matricula, teamId: u.ownerId, teamName: u.ownerName, sector: u.sector, shift: u.shift, workTeam: u.workTeam, sizes: u.sizes, footwearModel: u.footwearModel, kit, signatureId: sigId, termsVersion: TERMS_VERSION, acceptLock: true, acceptData: true, at, collectedBy: mode === 'census' ? o.id : u.id, collectedByName: mode === 'census' ? o.name : u.name, mode });
  };
  const yr0 = new Date(nowTs).getFullYear();
  const old = { id: randomId(8), code: `REM-${yr0}-01`, sapOrder: '4500981234', title: 'Remessa de uniformes · trimestre anterior', note: '', deadline: nowTs - 68 * DAY, teamId: 'all', teamName: 'Todos os times', status: 'closed', createdAt: nowTs - 80 * DAY, by: gestor.id, byName: gestor.name, closedAt: nowTs - 63 * DAY, closedBy: gestor.id, closedByName: gestor.name, termsVersion: TERMS_VERSION };
  repo.put('campaigns', old);
  users.forEach((u, i) => { if (i !== 9 && i !== 12) { sign(old, u, old.createdAt + (1 + (i % 10)) * DAY * 0.9, i % 3 === 0 ? 'census' : 'self'); repo.put('users', u); } });
  old.report = { ...shipmentReport({ ...old, report: null }, repo.all('confirmations')), frozen: true, closedAt: old.closedAt, closedByName: gestor.name };
  repo.put('campaigns', old);
  const cur = { id: randomId(8), code: `REM-${yr0}-02`, title: 'Remessa de uniformes · próximo trimestre', note: 'Confira com atenção: depois de assinar, os tamanhos de camiseta e calça ficam travados até a entrega.', deadline: nowTs + 9 * DAY, teamId: 'all', teamName: 'Todos os times', status: 'open', createdAt: nowTs - 4 * DAY, by: gestor.id, byName: gestor.name, termsVersion: TERMS_VERSION };
  repo.put('campaigns', cur);
  [0, 1, 5, 7, 10, 13].forEach((i, k) => { const u = users[i]; const at = cur.createdAt + (0.3 + k * 0.5) * DAY; sign(cur, u, at, i === 7 ? 'census' : 'self'); u.uniformLock = { campaignId: cur.id, at }; repo.put('users', u); });
  [...users, first].forEach((u) => repo.put('notifications', { id: randomId(8), userId: u.id, text: `Nova remessa de uniformes: confira seus tamanhos e assine a confirmação até ${new Date(cur.deadline).toLocaleDateString('pt-BR')}.`, requestId: null, at: cur.createdAt, read: false, kind: 'campaign', campaignId: cur.id, reason: cur.note }));
  repo.put('audit', { id: randomId(8), at: nowTs - 60000, actorId: null, actorName: 'Sistema', action: 'Base de demonstração criada', detail: `${users.length + 1} colaboradores · ${counter} pedidos` });
  void first;
  return true;
}
