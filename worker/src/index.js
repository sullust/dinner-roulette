// Dinner Roulette (all-restaurants): static wheel page + /api/restaurants,
// which is built from data/restaurants-40.txt at deploy time (no storage, nothing editable).
import raw from '../../data/restaurants-40.txt';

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

const names = [...new Set(raw.split(/\r?\n/).map(clean).filter(Boolean))];
const list = names.map((name, i) => ({ id: 'r' + i, name }));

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
