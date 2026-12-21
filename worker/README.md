# Dinner Roulette (Cloudflare Worker)

Public version of the wheel. `public/` is the page, `src/index.js` is a tiny API
that keeps the restaurant list in Workers KV (namespace `dinner-roulette`, already
created and wired up in `wrangler.jsonc`).

Deploy (needs a free Cloudflare account):

    cd worker
    npm install
    npx wrangler login
    npx wrangler deploy

It prints a `https://dinner-roulette.<you>.workers.dev` link. The first visit shows
a starter list; after that, whatever is added or removed is saved for everyone.
Adding or removing restaurants needs a password (set as `PASSWORD` in `src/index.js`). Limits: 100 restaurants, 40 characters each.
