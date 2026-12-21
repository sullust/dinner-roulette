// Dinner Roulette (all-restaurants): static wheel page + /api/restaurants,
// which is built from data/restaurants-40.txt at deploy time (no storage, nothing editable).
import raw from '../../data/restaurants-40.txt';
import ubereats from '../../data/restaurants-ubereats.txt';

// "Panera Bread (570 Universal Drive) (15)"  ->  "Panera Bread"
// Drops the trailing travel time, any (parenthetical) address or town,
// and a trailing " - street / town" tail.
function clean(line) {
  return line
    .replace(/\s*\(\d+\)\s*$/, '')       // travel time in minutes
    .replace(/\s*\([^)]*\)/g, '')         // (address), (town), (store number)
    .replace(/\s+-\s+.*$/, '')            // " - 1658 Litchfield Turnpike", " - West Haven, CT"
    .replace(/\s+CT$/, '')                // "Five Guys CT" left over from "... CT - 4071"
    .replace(/\s+/g, ' ')
    .trim();
}

// Uber Eats store links (plain store pages: no delivery address or tracking in the URL;
// Uber Eats uses whatever address is saved on the orderer's account). Format: "Name | url".
const links = new Map(
  ubereats.split(/\r?\n/).map(l => l.split(' | ')).filter(p => p.length === 2).map(([n, u]) => [n.trim(), u.trim()])
);
const searchUrl = name => 'https://www.ubereats.com/search?q=' + encodeURIComponent(name);

const seen = new Set();
const list = [];
for (const line of raw.split(/\r?\n/)) {
  const name = clean(line);
  if (!name || seen.has(name)) continue;
  seen.add(name);
  list.push({ id: 'r' + list.length, name, link: links.get(name) || searchUrl(name) });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/restaurants' && req.method === 'GET') {
      return new Response(JSON.stringify(list), {
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
    }
    return env.ASSETS.fetch(req);
  },
};
