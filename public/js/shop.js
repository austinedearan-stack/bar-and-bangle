import { api, esc, productCard, getCategories, sizeChip, styleTag, colourHex, plural, BRAND } from "./common.js";

const $ = (id) => document.getElementById(id);
const slug = (location.pathname.match(/^\/shop\/([a-z0-9-]+)/) || [])[1] || null;
const params = new URLSearchParams(location.search);
const list = (key) => (params.get(key) || "").split(",").map((s) => s.trim()).filter(Boolean);
const KEYS = ["size", "style", "colour"];
const FIELD = { size: "size_label", style: "style", colour: "colour" };

let products = [];
const state = {
  sold: params.get("sold") === "1",
  size: new Set(list("size")),
  style: new Set(list("style")),
  colour: new Set(list("colour")),
};

function num(id) {
  const v = parseFloat($(id).value);
  return Number.isFinite(v) ? v : null;
}

function sorted(items) {
  const by = (fn, dir) => [...items].sort((a, b) => dir * (fn(a) - fn(b)));
  switch ($("sort").value) {
    case "price-asc": return by((p) => p.price, 1);
    case "price-desc": return by((p) => p.price, -1);
    case "name": return [...items].sort((a, b) => a.name.localeCompare(b.name));
    default: return [...items].sort((a, b) => b.in_stock - a.in_stock);
  }
}

function syncUrl() {
  const q = new URLSearchParams();
  for (const key of KEYS) if (state[key].size) q.set(key, [...state[key]].join(","));
  if (state.sold) q.set("sold", "1");
  const text = q.toString().replace(/%2C/g, ",");
  history.replaceState(null, "", location.pathname + (text ? `?${text}` : ""));
}

function render() {
  const pMin = num("f-price-min"), pMax = num("f-price-max");
  const out = sorted(products.filter((p) =>
    (state.sold || p.in_stock) &&
    KEYS.every((key) => !state[key].size || state[key].has(p[FIELD[key]])) &&
    (pMin == null || p.price >= pMin) && (pMax == null || p.price <= pMax)
  ));
  $("grid").innerHTML = out.map(productCard).join("");
  $("empty").hidden = out.length > 0;
  $("result-count").textContent = plural(out.length);
  for (const key of KEYS) {
    const set = $(`f-${key}`);
    set.classList.toggle("none-active", state[key].size === 0);
    set.querySelectorAll("[data-value]").forEach((b) => b.setAttribute("aria-pressed", String(state[key].has(b.dataset.value))));
  }
  $("f-sold").checked = state.sold;
  const active = KEYS.reduce((n, key) => n + state[key].size, 0) + [pMin, pMax].filter((v) => v != null).length + (state.sold ? 1 : 0);
  $("filters-open").textContent = active ? `Filters (${active})` : "Filters";
  syncUrl();
}

function buildToggles(key, label, order) {
  const counts = new Map();
  for (const p of products) {
    const v = p[FIELD[key]];
    if (v) counts.set(v, (counts.get(v) || 0) + 1);
  }
  if (!counts.size) return;
  $(`f-${key}`).innerHTML = [...counts].sort(order).map(([value, n]) => `
    <button class="toggle${key === "colour" ? " wash-toggle" : ""}" type="button" data-value="${esc(value)}" aria-pressed="false">${label(value, n)}</button>`).join("");
  $(`f-${key}`).addEventListener("click", (e) => {
    const btn = e.target.closest("[data-value]");
    if (!btn) return;
    if (state[key].has(btn.dataset.value)) state[key].delete(btn.dataset.value);
    else state[key].add(btn.dataset.value);
    render();
  });
  $(`g-${key}`).hidden = false;
}

function clearAll() {
  $("f-price-min").value = "";
  $("f-price-max").value = "";
  state.sold = false;
  for (const key of KEYS) state[key].clear();
  render();
}

async function init() {
  $("h-size").textContent = BRAND.size.label;
  $("h-style").textContent = BRAND.style.label;

  const cats = await getCategories();
  $("category-links").innerHTML = [
    `<a href="/shop"${slug ? "" : ' aria-current="page"'}>All</a>`,
    ...cats.map((c) => `<a href="/shop/${esc(c.slug)}"${c.slug === slug ? ' aria-current="page"' : ""}>${esc(c.name)}</a>`),
  ].join("");
  const cat = cats.find((c) => c.slug === slug);
  if (cat) {
    $("page-title").textContent = cat.name;
    document.querySelector(".crumbs").innerHTML =
      `<a href="/">Home</a><span>/</span><a href="/shop">Shop</a><span>/</span><span>${esc(cat.name)}</span>`;
  }

  try {
    products = await api(slug ? `/api/products?category=${encodeURIComponent(slug)}` : "/api/products");
  } catch {
    $("grid").innerHTML = "";
    $("result-count").textContent = "Could not load products. Refresh to try again.";
    return;
  }

  const numeric = (a, b) => (parseFloat(a[0]) || 0) - (parseFloat(b[0]) || 0) || a[0].localeCompare(b[0]);
  const alpha = (a, b) => a[0].localeCompare(b[0]);
  buildToggles("size", (s) => sizeChip(s), numeric);
  buildToggles("style", (s, n) => styleTag(s).replace("</span>", `<span class="n num">${n}</span></span>`), alpha);
  buildToggles("colour", (c, n) => {
    const hex = colourHex(c);
    return `<span class="wash"><i${hex ? ` style="background:${hex}"` : ' class="multi"'}></i>${esc(c)}<span class="n num">${n}</span></span>`;
  }, alpha);

  $("f-sold").addEventListener("change", (e) => { state.sold = e.target.checked; render(); });
  for (const id of ["f-price-min", "f-price-max"]) $(id).addEventListener("input", render);
  $("sort").addEventListener("change", render);
  $("f-clear").addEventListener("click", clearAll);
  $("empty-clear").addEventListener("click", clearAll);

  const filters = $("filters");
  $("filters-open").addEventListener("click", () => filters.classList.add("open"));
  $("filters-close").addEventListener("click", () => filters.classList.remove("open"));

  if (!products.length) {
    $("empty").querySelector("h2").textContent = "Nothing listed here yet";
    $("empty-clear").hidden = true;
  }
  render();
}

init();
