// Dinner Roulette: static page (from ./public) + a tiny list API backed by KV.
const KEY = 'restaurants';
const MAX_ITEMS = 100;   // keeps trolls from stuffing the list
const MAX_NAME = 40;
const PASSWORD = 'chrysler';   // gates adding/removing; visitors can still view and spin

const SEED = [
  'Millpond Gatherings', 'Cranky Coqui', 'Ugly Dumpling', "Jaya's Kitchen",
  'Six One Nine Supper Club', 'Akatsuki', 'Transilvania Restaurant & Bar',
  'Fair Haven Oyster Co.', 'Funju Noodle Bar', 'MiKro Depot', 'Shell & Bones Oyster Bar',
].map((name, i) => ({ id: 'seed' + i, name, added: i + 1 }));

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function read(env) {
  const raw = await env.LIST.get(KEY, 'json');
  return raw ?? SEED;               // first visit: show the starter list
}
const write = (env, list) => env.LIST.put(KEY, JSON.stringify(list));

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const authed = req.headers.get('x-password') === PASSWORD;
    if (url.pathname === '/api/auth') return authed ? json({ ok: true }) : json({ error: 'wrong password' }, 401);
    if (!url.pathname.startsWith('/api/restaurants')) return env.ASSETS.fetch(req);
    if (req.method !== 'GET' && !authed) return json({ error: 'wrong password' }, 401);

    const id = decodeURIComponent(url.pathname.slice('/api/restaurants'.length).replace(/^\//, ''));
    let list = await read(env);

    if (req.method === 'GET') return json(list);

    if (req.method === 'POST') {
      let body; try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
      const name = String(body?.name ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
      if (!name) return json({ error: 'name required' }, 400);
      if (list.some(r => r.name.toLowerCase() === name.toLowerCase())) return json(list);
      if (list.length >= MAX_ITEMS) return json({ error: 'list is full' }, 400);
      list.push({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, added: Date.now() });
      await write(env, list);
      return json(list);
    }

    if (req.method === 'DELETE' && id) {
      list = list.filter(r => r.id !== id);
      await write(env, list);
      return json(list);
    }
    return json({ error: 'not found' }, 404);
  },
};
