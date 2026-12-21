# Dinner Roulette (all-restaurants)

The wheel is filled from `../data/restaurants-40.txt`. The Worker imports that file
when it is bundled, strips the address and travel time from each line, and serves the
result at `/api/restaurants`. There is no storage and no Manage page; to change the
wheel, edit the data file and redeploy.

Deploy (needs a free Cloudflare account):

    cd worker
    npm install
    npx wrangler login
    npx wrangler deploy

Publishes as `dinner-roulette-all` -> https://dinner-roulette-all.sullust.workers.dev
