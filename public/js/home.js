import { api, esc, formatPrice, plural, productCard, getCategories, sizeChip, colourHex, thumbUrl } from "./common.js";
import { showcase, ticker } from "./fx.js";

const $ = (id) => document.getElementById(id);
const FIELD_ORDER = [6, 1, 3, 2, 4, 7, 0, 5];

function renderHero(inStock, categories) {
  if (inStock.length) {
    const pill = $("hero-status");
    pill.querySelector('[data-stat="stock"]').textContent = `${plural(inStock.length)} in stock`;
    pill.querySelector('[data-stat="price"]').textContent = `from ${formatPrice(Math.min(...inStock.map((p) => p.price)))}`;
    pill.hidden = false;
  }
  showcase($("hero-media"), inStock.filter((p) => p.images.length).map((p) => ({
    img: thumbUrl(p.images[0]),
    name: p.name,
    price: formatPrice(p.price),
    href: `/p/${p.slug}`,
    chip: sizeChip(p.size_label),
  })));
  ticker($("ticker"), inStock.length
    ? inStock.map((p) => ({ text: p.name, price: formatPrice(p.price), href: `/p/${p.slug}` }))
    : categories.map((c) => ({ text: c.name, href: `/shop/${c.slug}` })));
}

function renderColours(inStock) {
  const counts = new Map();
  for (const p of inStock) if (p.colour) counts.set(p.colour, (counts.get(p.colour) || 0) + 1);
  if (!counts.size) return;
  $("colour-picks").innerHTML = [...counts].sort((a, b) => b[1] - a[1]).map(([colour, n]) => {
    const hex = colourHex(colour);
    return `<a class="colour-pick" href="/shop?colour=${encodeURIComponent(colour)}"><i${hex ? ` style="background:${hex}"` : ' class="multi"'}></i><span>${esc(colour)}</span><span class="n num">${n}</span></a>`;
  }).join("");
  $("colour-section").hidden = false;
}

function categoryCard(c, i, inStock) {
  const items = inStock.filter((p) => p.category_slug === c.slug);
  const cover = items.find((p) => p.images.length)?.images[0];
  return `
    <a class="cfield pick-card${items.length ? "" : " is-empty"}" style="--c:var(--f${FIELD_ORDER[i % FIELD_ORDER.length]})" href="/shop/${esc(c.slug)}">
      <span class="pick-top"><span class="num">${String(i + 1).padStart(2, "0")}</span>${items.length
        ? `<span class="pick-badge"><span class="ping"></span>${items.length} in stock</span>`
        : '<span class="pick-badge">Coming soon</span>'}</span>
      <span class="pick-title">${esc(c.name)}</span>
      ${cover ? `<span class="pick-photo"><img src="${thumbUrl(cover)}" alt="" loading="lazy"></span>` : ""}
      ${items.length ? `<ul class="pick-list">${items.slice(0, 3).map((p) => `
        <li>${p.images[0] ? `<img src="${thumbUrl(p.images[0])}" alt="" loading="lazy">` : "<span></span>"}<span>${esc(p.name)}</span><b>${formatPrice(p.price)}</b></li>`).join("")}</ul>` : ""}
    </a>`;
}

async function init() {
  const [products, categories] = await Promise.all([api("/api/products").catch(() => []), getCategories()]);
  const inStock = products.filter((p) => p.in_stock);
  renderHero(inStock, categories);
  renderColours(inStock);
  $("categories").innerHTML = categories.map((c, i) => categoryCard(c, i, inStock)).join("");

  const list = [...inStock, ...products.filter((p) => !p.in_stock)].slice(0, 8);
  if (list.length) $("latest").innerHTML = list.map(productCard).join("");
  else $("latest-section").hidden = true;
}

init();
