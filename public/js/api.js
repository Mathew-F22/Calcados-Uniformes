// Camada de dados: Firebase quando configurado; caso contrário, modo demonstração (dados só neste navegador).
import { createService, seedDemo } from './core/service.js';
import { firebaseConfig } from './firebase-config.js';

const TOKEN_KEY = 'cu.token';
const DB_KEY = 'cu.demo.db.v11';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } },
};
class ApiError extends Error { constructor(msg, status) { super(msg); this.status = status; } }

function localRepo() {
  let mem = {};
  try { mem = JSON.parse(store.get(DB_KEY) || '{}'); } catch { mem = {}; }
  let timer = null;
  const persist = () => { clearTimeout(timer); timer = setTimeout(() => store.set(DB_KEY, JSON.stringify(mem)), 50); };
  const col = (c) => (mem[c] ||= {});
  return {
    all: (c) => Object.values(col(c)).map((d) => structuredClone(d)),
    get: (c, id) => (col(c)[id] ? structuredClone(col(c)[id]) : null),
    put: (c, doc) => { col(c)[doc.id] = structuredClone(doc); persist(); return doc; },
    del: (c, id) => { delete col(c)[id]; persist(); },
    reset: () => { mem = {}; store.set(DB_KEY, null); },
  };
}

export async function createApi() {
  if (firebaseConfig && firebaseConfig.apiKey) {
    const { createFirebaseApi } = await import('./fb-api.js');
    return createFirebaseApi(firebaseConfig);
  }
  let token = store.get(TOKEN_KEY);
  const repo = localRepo();
  await seedDemo(repo);
  const local = createService(repo);
  async function call(action, payload) {
    try { return await local.call(token, action, structuredClone(payload || {})); }
    catch (e) { throw new ApiError(e.message, e.status || 400); }
  }
  return {
    mode: 'demo', online: false,
    get token() { return token; },
    async login(matricula, password) { const r = await call('login', { matricula, password, device: navigator.userAgent }); token = r.token; store.set(TOKEN_KEY, token); return r; },
    async logout() { try { await call('logout'); } catch {} token = null; store.set(TOKEN_KEY, null); },
    call,
    async resetDemo() { repo.reset(); await seedDemo(repo); token = null; store.set(TOKEN_KEY, null); },
  };
}
