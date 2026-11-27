// Bargain Beacon: render the deal board, search, filters, sorting and the
// deal detail page. No network requests: every deal comes from deals.js,
// every filter runs on the data already in the page.

import { deals, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import { signalOf, formatPrice, verdictLine, VERDICT_ORDER } from "./signal.js";

const app = document.getElementById("app");

// Filter state, readable from the address so a view can be shared or shot:
//   #/                                   home, best deals first
//   #/?category=Audio&min=40&sort=discount   filtered home view
//   #/deal/airpods-pro-3                  one deal's detail page
function readState() {
  const hash = window.location.hash || "#/";
  const [path, query] = hash.slice(2).split("?");
  const params = new URLSearchParams(query || "");
  return {
    view: path.startsWith("deal/") ? "deal" : "home",
    dealId: path.startsWith("deal/") ? path.slice(5) : "",
    q: params.get("q") || "",
    category: params.get("category") || "All",
    store: params.get("store") || "All",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("category", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  window.location.hash = "#/" + (query ? "?" + query : "");
}

function matches(deal, state) {
  if (state.category !== "All" && deal.category !== state.category) return false;
  if (state.store !== "All" && deal.store !== state.store) return false;
  if (signalOf(deal).pct < state.min) return false;
  if (state.q) {
    const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
    if (!hay.includes(state.q.toLowerCase())) return false;
  }
  return true;
}

function sortDeals(list, sort) {
  const copy = list.slice();
  if (sort === "discount") {
    copy.sort((a, b) => signalOf(b).pct - signalOf(a).pct || signalOf(b).save - signalOf(a).save);
  } else if (sort === "saving") {
    copy.sort((a, b) => signalOf(b).save - signalOf(a).save);
  } else if (sort === "price") {
    copy.sort((a, b) => a.price - b.price);
  } else {
    // Best deals first: verdict rank, then discount, then dollars saved.
    copy.sort(
      (a, b) =>
        VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict] ||
        signalOf(b).pct - signalOf(a).pct ||
        signalOf(b).save - signalOf(a).save,
    );
  }
  return copy;
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tileInitials(title) {
  const words = title.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean);
  return (words[0] || "?").slice(0, 1) + (words[1] ? words[1].slice(0, 1) : "");
}

function cardHtml(deal) {
  const s = signalOf(deal);
  return (
    '<article class="card">' +
    '<div class="tile" aria-hidden="true">' + esc(tileInitials(deal.title)) + "</div>" +
    '<div class="card-body">' +
    '<h3><a href="#/deal/' + esc(deal.id) + '">' + esc(deal.title) + "</a></h3>" +
    '<p class="meta">' + esc(deal.store) + " &middot; " + esc(deal.category) + "</p>" +
    '<p class="prices"><span class="sale">' + formatPrice(deal.price) + '</span> <span class="was">' +
    formatPrice(deal.was) + '</span> <span class="pct">-' + s.pct + "%</span></p>" +
    '<p class="save">You save ' + formatPrice(s.save) + ' <span class="badge badge-' + s.tone + '">' + esc(s.label) + "</span></p>" +
    '<p class="checked">Checked ' + esc(CHECKED_LABEL) + " &middot; " + esc(deal.source) + "</p>" +
    '<a class="buy" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>" +
    "</div></article>"
  );
}

function optionHtml(value, label, current) {
  return (
    '<option value="' + esc(value) + '"' + (value === current ? " selected" : "") + ">" + esc(label) + "</option>"
  );
}

function renderHome(state) {
  const filtered = sortDeals(deals.filter((d) => matches(d, state)), state.sort);
  const cats = ["All"].concat(CATEGORIES);
  const stores = ["All"].concat(STORES.filter((s) => deals.some((d) => d.store === s)));
  let html =
    '<section class="controls" aria-label="Search and filters">' +
    '<input id="q" type="search" placeholder="Search deals, stores, categories&hellip;" value="' + esc(state.q) + '" aria-label="Search deals">' +
    '<label>Category <select id="category">' +
    cats.map((c) => optionHtml(c, c === "All" ? "All categories" : c, state.category)).join("") +
    "</select></label>" +
    '<label>Store <select id="store">' +
    stores.map((s) => optionHtml(s, s === "All" ? "All stores" : s, state.store)).join("") +
    "</select></label>" +
    '<label>Min. discount <select id="min">' +
    [0, 20, 30, 40, 50].map((m) => optionHtml(String(m), m === 0 ? "Any discount" : m + "% or more", String(state.min))).join("") +
    "</select></label>" +
    '<label>Sort <select id="sort">' +
    optionHtml("best", "Best deals first", state.sort) +
    optionHtml("discount", "Biggest discount", state.sort) +
    optionHtml("saving", "Biggest saving ($)", state.sort) +
    optionHtml("price", "Lowest price", state.sort) +
    "</select></label>" +
    "</section>" +
    '<p class="count" role="status">Showing ' + filtered.length + " of " + deals.length + " deals &middot; sorted: " +
    (state.sort === "best" ? "best deals first" : state.sort === "discount" ? "biggest discount" : state.sort === "saving" ? "biggest saving" : "lowest price") +
    "</p>";
  if (filtered.length === 0) {
    html += '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>';
  } else {
    html += '<div class="grid">' + filtered.map(cardHtml).join("") + "</div>";
  }
  app.innerHTML = html;
  document.getElementById("q").addEventListener("input", (e) => {
    state.q = e.target.value;
    refresh(state, false);
  });
  document.getElementById("category").addEventListener("change", (e) => {
    state.category = e.target.value;
    writeState(state);
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    writeState(state);
  });
  document.getElementById("min").addEventListener("change", (e) => {
    state.min = Number(e.target.value);
    writeState(state);
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    writeState(state);
  });
}

function renderDeal(state) {
  const deal = deals.find((d) => d.id === state.dealId);
  if (!deal) {
    app.innerHTML = '<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a>.</p>';
    return;
  }
  const s = signalOf(deal);
  let html =
    '<p class="back"><a href="#/">&larr; All deals</a></p>' +
    '<article class="detail">' +
    '<div class="tile big" aria-hidden="true">' + esc(tileInitials(deal.title)) + "</div>" +
    "<h2>" + esc(deal.title) + "</h2>" +
    '<p class="meta">' + esc(deal.store) + " &middot; " + esc(deal.category) + "</p>" +
    '<p class="prices big"><span class="sale">' + formatPrice(deal.price) + '</span> <span class="was">' +
    formatPrice(deal.was) + '</span> <span class="pct">-' + s.pct + "%</span></p>" +
    '<p class="save">You save ' + formatPrice(s.save) + ' <span class="badge badge-' + s.tone + '">' + esc(s.label) + "</span></p>" +
    '<p class="verdict"><strong>Is it really a deal?</strong> ' + esc(verdictLine(deal)) + "</p>" +
    '<p class="evidence"><strong>Why this verdict:</strong> ' + esc(deal.evidence) + "</p>" +
    '<p class="checked">Price checked ' + esc(CHECKED_LABEL) + ". Source: " + esc(deal.source) + ".</p>";
  if (deal.note) html += '<p class="note"><strong>Before you buy:</strong> ' + esc(deal.note) + "</p>";
  if (deal.also && deal.also.length) {
    html +=
      "<h3>Same product at other stores</h3><ul class=\"also\">" +
      deal.also.map((a) => "<li>" + esc(a.store) + ": <strong>" + formatPrice(a.price) + "</strong></li>").join("") +
      "</ul>";
  }
  html +=
    '<a class="buy big" href="' + esc(deal.url) + '" target="_blank" rel="noopener">View at ' + esc(deal.store) + " &rarr;</a>" +
    "</article>";
  app.innerHTML = html;
}

function refresh(state, rerender) {
  if (rerender) {
    render();
    return;
  }
  const filtered = sortDeals(deals.filter((d) => matches(d, state)), state.sort);
  const grid = app.querySelector(".grid");
  const count = app.querySelector(".count");
  const empty = app.querySelector(".empty");
  if (grid) grid.innerHTML = filtered.map(cardHtml).join("");
  if (count) count.textContent = "Showing " + filtered.length + " of " + deals.length + " deals";
  if (empty) empty.remove();
  if (filtered.length === 0 && grid) {
    grid.insertAdjacentHTML(
      "afterend",
      '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>',
    );
  }
}

function render() {
  const state = readState();
  if (state.view === "deal") renderDeal(state);
  else renderHome(state);
}

window.addEventListener("hashchange", render);
render();
