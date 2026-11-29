import { api, esc, formatPrice, plural, productCard, getCategories, icons, sizeChip, colourHex, thumbUrl } from "./common.js";

const $ = (id) => document.getElementById(id);

function renderHero(inStock, categories) {
  const featured = inStock.filter((p) => p.images.length).slice(0, 3);
  if (featured.length === 3) {
    $("hero-media").className = "mosaic";
    $("hero-media").innerHTML = featured.map((p, i) => `
      <a href="/p/${esc(p.slug)}">
        <img src="${i === 0 ? `/img/${p.images[0].id}` : thumbUrl(p.images[0])}" alt="${esc(p.name)}" decoding="async"${i === 0 ? ' fetchpriority="high"' : ""}>
        <span class="mosaic-label">${sizeChip(p.size_label)}<span class="t">${esc(p.name)}</span></span>
      </a>`).join("");
  }
  if (!inStock.length) return;
  const meta = $("hero-meta");
  meta.querySelector('[data-stat="stock"]').textContent = plural(inStock.length);
  meta.querySelector('[data-stat="price"]').textContent = formatPrice(Math.min(...inStock.map((p) => p.price)));
  meta.querySelector('[data-stat="categories"]').textContent = categories.filter((c) => c.in_stock_count).length;
  meta.hidden = false;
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

async function init() {
  const [products, categories] = await Promise.all([api("/api/products").catch(() => []), getCategories()]);
  const inStock = products.filter((p) => p.in_stock);
  renderHero(inStock, categories);
  renderColours(inStock);

  const cover = (slug) => products.find((p) => p.category_slug === slug && p.images.length)?.images[0];
  $("categories").innerHTML = categories.map((c, i) => {
    const img = cover(c.slug);
    return `
      <a class="category-row" href="/shop/${esc(c.slug)}">
        <span class="idx num">${String(i + 1).padStart(2, "0")}</span>
        <span class="name">${img ? `<img src="${thumbUrl(img)}" alt="" loading="lazy">` : ""}${esc(c.name)}</span>
        <span class="count num">${c.in_stock_count ? `<span class="stock">${c.in_stock_count} in stock</span>` : '<span class="stock is-hidden">Coming soon</span>'}</span>
        <span class="go" aria-hidden="true">${icons.arrow}</span>
      </a>`;
  }).join("");

  const list = [...inStock, ...products.filter((p) => !p.in_stock)].slice(0, 8);
  if (list.length) $("latest").innerHTML = list.map(productCard).join("");
  else $("latest-section").hidden = true;
}

init();
