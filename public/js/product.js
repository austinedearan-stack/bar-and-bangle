import {
  api, esc, formatPrice, getSettings, whatsappLink, productCard, icons, cart,
  sizeChip, styleTag, colourSwatch, stockTag, addAttrs, thumbUrl, BRAND,
} from "./common.js";

const slug = (location.pathname.match(/^\/p\/([a-z0-9-]+)/) || [])[1];
const root = document.getElementById("product");
let qty = 1;

function gallery(p) {
  if (!p.images.length) return '<div class="gallery-main"><span class="card-noimg">No photo</span></div>';
  const many = p.images.length > 1;
  return `
    <div class="gallery-main">
      <img id="main-img" src="/img/${p.images[0].id}" alt="${esc(p.name)}, photo 1 of ${p.images.length}">
      ${many ? `
        <button class="gallery-nav prev" type="button" data-step="-1" aria-label="Previous photo">${icons.left}</button>
        <button class="gallery-nav next" type="button" data-step="1" aria-label="Next photo">${icons.right}</button>
        <span class="gallery-count num" id="img-count">1 / ${p.images.length}</span>` : ""}
    </div>
    ${many ? `<div class="thumbs">${p.images.map((img, i) => `
      <button type="button" data-index="${i}" aria-label="Photo ${i + 1}"${i === 0 ? ' aria-current="true"' : ""}>
        <img src="${thumbUrl(img)}" alt="" loading="lazy">
      </button>`).join("")}</div>` : ""}`;
}

function specs(p) {
  const items = [
    [BRAND.size.label, p.size_label],
    [BRAND.style.label, p.style],
    ["Colour", p.colour],
    ["Details", p.material],
    ["Category", p.category_name],
  ].filter(([, v]) => v);
  return `<dl class="spec-list">${items.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
}

function orderBox(p, wa) {
  if (!p.in_stock) return `<button class="btn btn-outline" type="button" disabled>Sold out</button>`;
  const inCart = cart.qty(p.id);
  const room = p.stock - inCart;
  qty = Math.max(1, Math.min(qty, Math.max(room, 1)));
  const ask = wa ? `<a class="btn btn-outline" href="${esc(wa)}" target="_blank" rel="noopener">${icons.whatsapp} Ask on WhatsApp</a>` : "";
  const stepper = `
    <div class="qty" role="group" aria-label="Quantity">
      <button type="button" data-qty="-1" aria-label="One fewer"${qty <= 1 ? " disabled" : ""}>${icons.minus}</button>
      <span class="num" aria-live="polite">${qty}</span>
      <button type="button" data-qty="1" aria-label="One more"${qty >= room ? " disabled" : ""}>${icons.plus}</button>
    </div>`;
  const add = room > 0
    ? `<div class="buy-row">${stepper}<button class="btn btn-primary" type="button" ${addAttrs(p, "#main-img")} data-qty="${qty}">${icons.bag} Add to cart</button></div>`
    : `<p class="fine">All ${p.stock} in stock are already in your cart.</p>`;
  const inCartRow = inCart
    ? `<a class="btn btn-secondary" href="/cart">${icons.bag} ${inCart} in your cart. View cart</a>
       <button class="btn btn-outline" type="button" id="cart-remove">Remove from cart</button>`
    : "";
  return add + inCartRow + ask;
}

function buyBar(p) {
  if (!p.in_stock) return "";
  const inCart = cart.qty(p.id);
  return `<span class="price num">${formatPrice(p.price)}</span>` + (inCart
    ? `<a class="btn btn-secondary" href="/cart">${icons.bag} View cart (${inCart})</a>`
    : `<button class="btn btn-primary" type="button" ${addAttrs(p, "#main-img")}>${icons.bag} Add to cart</button>`);
}

function render(p, settings) {
  const url = `${location.origin}/p/${p.slug}`;
  const wa = whatsappLink(settings.whatsapp_number, `Hello ${BRAND.name} I have a question about the ${p.name} (${formatPrice(p.price)}). ${url}`);

  root.innerHTML = `
    <div>${gallery(p)}</div>
    <div class="details">
      <p class="eyebrow">${esc(p.category_name)}</p>
      <h1>${esc(p.name)}</h1>
      <div class="detail-tags">${sizeChip(p.size_label, true)}${styleTag(p.style)}${colourSwatch(p.colour)}${stockTag(p)}</div>
      <div class="price-row"><span class="price num">${formatPrice(p.price)}</span></div>
      <div class="order-box" id="order-box">${orderBox(p, wa)}</div>
      ${specs(p)}
      ${p.description ? `<p class="description">${esc(p.description)}</p>` : ""}
    </div>`;

  bindGallery(p);

  const box = document.getElementById("order-box");
  const bar = document.createElement("div");
  bar.className = "buy-bar";
  bar.innerHTML = buyBar(p);
  document.body.append(bar);
  document.body.classList.toggle("has-buy-bar", p.in_stock);
  const redraw = () => {
    box.innerHTML = orderBox(p, wa);
    bar.innerHTML = buyBar(p);
  };
  box.addEventListener("click", (e) => {
    const step = e.target.closest(".qty [data-qty]");
    if (step) {
      qty += Number(step.dataset.qty);
      redraw();
    } else if (e.target.closest("#cart-remove")) {
      cart.remove(p.id);
    }
  });
  document.addEventListener("cartchange", () => {
    qty = 1;
    redraw();
  });

  document.getElementById("crumbs").innerHTML = `<a href="/">Home</a><span>/</span><a href="/shop">Shop</a><span>/</span>
    <a href="/shop/${esc(p.category_slug)}">${esc(p.category_name)}</a><span>/</span><span>${esc(p.name)}</span>`;
}

function bindGallery(p) {
  const main = document.getElementById("main-img");
  if (!main) return;
  let index = 0;
  const thumbs = [...root.querySelectorAll(".thumbs button")];
  const count = document.getElementById("img-count");
  const show = (i) => {
    index = (i + p.images.length) % p.images.length;
    main.src = `/img/${p.images[index].id}`;
    main.alt = `${p.name}, photo ${index + 1} of ${p.images.length}`;
    thumbs.forEach((t, n) => t.setAttribute("aria-current", String(n === index)));
    if (count) count.textContent = `${index + 1} / ${p.images.length}`;
  };
  root.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => show(index + Number(b.dataset.step))));
  thumbs.forEach((t) => t.addEventListener("click", () => show(Number(t.dataset.index))));

  const box = document.getElementById("lightbox");
  const boxImg = box.querySelector("img");
  const close = () => box.classList.remove("open");
  main.addEventListener("click", () => {
    boxImg.src = main.src;
    boxImg.alt = main.alt;
    box.classList.add("open");
  });
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.getElementById("lightbox-close").addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (box.classList.contains("open")) {
      if (e.key === "Escape") close();
      return;
    }
    if (e.target.closest("input, textarea, select")) return;
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
}

async function renderRelated(p) {
  const all = await api(`/api/products?category=${encodeURIComponent(p.category_slug)}`).catch(() => []);
  const picks = all.filter((x) => x.id !== p.id && x.in_stock).slice(0, 4);
  if (!picks.length) return;
  document.getElementById("related-title").textContent = `More ${p.category_name.toLowerCase()}`;
  document.getElementById("related").innerHTML = picks.map(productCard).join("");
  document.getElementById("related-link").href = `/shop/${p.category_slug}`;
  document.getElementById("related-section").hidden = false;
}

async function init() {
  try {
    const [p, settings] = await Promise.all([api(`/api/products/${slug}`), getSettings()]);
    render(p, settings);
    renderRelated(p);
  } catch {
    root.innerHTML = `<div class="notfound"><h1>Not found</h1><p>This product is no longer listed.</p><a class="btn btn-outline" href="/shop">Back to shop</a></div>`;
  }
}

init();
