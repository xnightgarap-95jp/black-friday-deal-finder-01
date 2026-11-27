[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/xnightgarap-95jp/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/xnightgarap-95jp/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Bargain Beacon — Black Friday 2026 deal finder

A static deal-finder site of real Black Friday and Cyber Monday deals, built
for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**34 deals**, each found and checked by the agent on Black Friday itself
(27 November 2026, 14:47 UTC), with its product, store, store link, sale
price, usual price, discount, and the time the price was checked. Every price
was read from a deals source that names the store: The Verge's Black Friday
deals guide and CNN Underscored's Black Friday deals list, both read on
27 November 2026.

## What a shopper gets

- **Search + filters that work**: text search, category, store, minimum
  discount, and four sorts (best deals first, biggest discount, biggest
  saving in dollars, lowest price). Filter state lives in the address, so a
  filtered view can be shared.
- **An honest verdict on every deal**: `New low` (the source calls it an
  all-time low), `Strong deal` (a deep cut on a real usual price), or
  `Routine sale` (a small cut, not worth rushing for). The detail page shows
  the evidence behind the verdict, in the source's own words.
- **Same product, other stores**: where a deal is sold cheaper elsewhere,
  the detail page lists the other store and its price (AirPods Pro 3: $149
  at Amazon and Walmart, $179.99 at Best Buy).
- **Codes and conditions**: promo codes (SwitchBot `BFCMX30`, Eufy
  `WS24C28200NEW1`) and subscription conditions (Disney+/Hulu for new and
  returning subscribers only, ends 30 Nov) are shown on the deal, not hidden.
- **Phone layout**: the board reflows to one column under 560px, with the
  filters stacked.

## Run it

Serve `app/` with any static server at its root — for example, from inside
`app/`:

```sh
python3 -m http.server 8080
```

then open http://localhost:8080/.
The entry program copies `app/` and `screenshots/` to the output directory
and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the entry program (Node 22, standard library only).
- `app/index.html` — the page shell.
- `app/style.css` — the whole look, no framework, no web fonts.
- `app/deals.js` — the 34 checked deals and their sources.
- `app/signal.js` — discount math and the verdict badge.
- `app/app.js` — rendering, search, filters, sorting, hash routing.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 renders of the site's own code: the board, a filtered
  view, one deal's detail page, and the phone layout.

## Sources

Prices were read on 27 Nov 2026 from The Verge's Black Friday deals guide
and CNN Underscored's best Black Friday deals list. Prices change during the
sale — the site says so in its footer and on every deal card.
