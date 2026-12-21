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

// Google Maps search for the place, using the name plus the address/town from the data file
// ("Panera Bread (570 Universal Drive) (15)" -> "Panera Bread 570 Universal Drive CT").
function mapsUrl(line) {
  let q = line
    .replace(/\s*\(\d+\)\s*$/, '')    // travel time
    .replace(/\s+-\s+\d+$/, '')         // store number, e.g. " - 4071"
    .replace(/[()]/g, ' ')
    .replace(/\s+-\s+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!/\bct$/i.test(q)) q += ' CT';
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
}

const seen = new Set();
const list = [];
for (const line of raw.split(/\r?\n/)) {
  const name = clean(line);
  if (!name || seen.has(name)) continue;
  seen.add(name);
  list.push({ id: 'r' + list.length, name, maps: mapsUrl(line) });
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
