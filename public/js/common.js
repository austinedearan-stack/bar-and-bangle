import { reveal } from "./fx.js";

export const BRAND = window.BRAND;

const HUES = 8;
const LOW_STOCK = 3;
const KEY = BRAND.key;

export const icons = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  plus: '<svg class="i-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  check: '<svg class="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.24-1.37A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.82.83-3.03-.2-.31a8.2 8.2 0 1 1 6.95 3.85Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.17.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.7 6.7 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25 0-.38.11-.5l.37-.43c.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.85 2.04 4.76 4.76 0 0 0 1 2.53c.12.16 1.7 2.6 4.12 3.65.58.25 1.03.4 1.38.5.58.19 1.11.16 1.53.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.15-1.17-.06-.1-.22-.17-.47-.29Z"/></svg>',
};

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function formatPrice(n) {
  return `KSh ${Number(n || 0).toLocaleString("en-US")}`;
}

export function plural(n) {
  return `${n} ${BRAND.pieces[n === 1 ? 0 : 1]}`;
}

function hash(text) {
  return [...String(text)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

export function sizeHue(label) {
  const number = parseFloat(label);
  const index = Number.isFinite(number) ? Math.round(number / 2) : hash(label);
  return `var(--h${((index % HUES) + HUES) % HUES})`;
}

export function styleHue(style) {
  const i = BRAND.style.options.findIndex((s) => s.toLowerCase() === String(style).toLowerCase());
  return `var(--h${((i < 0 ? hash(style) : i) * 3 + 2) % HUES})`;
}

export function colourHex(colour) {
  return BRAND.colours.find((c) => c.name.toLowerCase() === String(colour).toLowerCase())?.hex || null;
}

export function sizeChip(label, large = false) {
  if (!label) return "";
  return `<span class="size-chip${large ? " lg" : ""}" style="--c:${sizeHue(label)}" title="${esc(BRAND.size.label)} ${esc(label)}">${esc(label)}</span>`;
}

export function styleTag(style) {
  return style ? `<span class="tag" style="--c:${styleHue(style)}">${esc(style)}</span>` : "";
}

export function colourSwatch(colour) {
  if (!colour) return "";
  const hex = colourHex(colour);
  return `<span class="wash"><i${hex ? ` style="background:${hex}"` : ' class="multi"'}></i>${esc(colour)}</span>`;
}

export function stockTag(p) {
  if (p.published === false) return '<span class="stock is-hidden">Hidden</span>';
  if (!p.in_stock) return '<span class="stock is-sold">Sold out</span>';
  if (p.stock <= LOW_STOCK) return `<span class="stock is-low">Only ${p.stock} left</span>`;
  return '<span class="stock">In stock</span>';
}

const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  },
};

export const cart = {
  items() {
    try {
      const raw = JSON.parse(store.get(`${KEY}-cart`) || "{}");
      const out = {};
      for (const [id, qty] of Object.entries(raw && typeof raw === "object" ? raw : {})) {
        if (Number.isInteger(Number(id)) && Number.isInteger(qty) && qty > 0) out[id] = qty;
      }
      return out;
    } catch {
      return {};
    }
  },
  ids() {
    return Object.keys(this.items()).map(Number);
  },
  count() {
    return Object.values(this.items()).reduce((sum, qty) => sum + qty, 0);
  },
  qty(id) {
    return this.items()[id] || 0;
  },
  has(id) {
    return this.qty(id) > 0;
  },
  set(id, qty) {
    const items = this.items();
    if (qty > 0) items[id] = qty;
    else delete items[id];
    store.set(`${KEY}-cart`, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cartchange"));
  },
  remove(id) {
    this.set(id, 0);
  },
  clear() {
    store.set(`${KEY}-cart`, "{}");
    document.dispatchEvent(new CustomEvent("cartchange"));
  },
};

export async function api(path, options) {
  const res = await fetch(path, { headers: { accept: "application/json" }, ...options });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { status: res.status, data: body });
  }
  return res.json();
}

let settingsPromise;
export function getSettings() {
  settingsPromise ||= api("/api/settings").catch(() => ({ whatsapp_number: "", contact_email: "", payments: "off" }));
  return settingsPromise;
}

let categoriesPromise;
export function getCategories() {
  categoriesPromise ||= api("/api/categories").catch(() => []);
  return categoriesPromise;
}

export function whatsappLink(number, text) {
  if (!number) return null;
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function mailLink(email, subject, body) {
  if (!email) return null;
  const params = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean);
  return `mailto:${email}${params.length ? `?${params.join("&")}` : ""}`;
}

export function thumbUrl(img) {
  return `/img/${img.id}?size=thumb`;
}

export function addAttrs(p, flyFrom = "") {
  return `data-add="${p.id}" data-name="${esc(p.name)}" data-price="${formatPrice(p.price)}" data-img="${p.images[0]?.id || ""}"${flyFrom ? ` data-fly="${flyFrom}"` : ""}`;
}

export function productCard(p) {
  const imgs = p.images.slice(0, 2).map((img, i) =>
    i === 0
      ? `<img src="${thumbUrl(img)}" alt="${esc(p.name)}" loading="lazy" decoding="async"${img.width ? ` width="${img.width}" height="${img.height}"` : ""}>`
      : `<img data-src="${thumbUrl(img)}" alt="" decoding="async">`
  ).join("");
  const inCart = cart.has(p.id);
  const tags = styleTag(p.style) + colourSwatch(p.colour);
  const href = `/p/${esc(p.slug)}`;
  return `
    <article class="card${p.in_stock ? "" : " is-sold"}">
      <div class="card-figure">
        <a class="card-media" href="${href}" tabindex="-1" aria-hidden="true">
          <span class="card-size">${sizeChip(p.size_label)}</span>
          ${p.in_stock ? "" : '<span class="badge-sold">Sold out</span>'}
          ${imgs || '<span class="card-noimg">No photo</span>'}
        </a>
        ${p.in_stock ? `<button class="card-add" type="button" ${addAttrs(p)} aria-pressed="${inCart}" aria-label="${inCart ? "Remove" : "Add"} ${esc(p.name)} ${inCart ? "from" : "to"} cart">${icons.plus}${icons.check}</button>` : ""}
      </div>
      <div class="card-top">
        <a class="card-name" href="${href}">${esc(p.name)}</a>
        <span class="card-price num">${formatPrice(p.price)}</span>
      </div>
      ${tags ? `<div class="card-tags">${tags}</div>` : ""}
      ${p.in_stock && p.stock <= LOW_STOCK ? `<div class="card-tags">${stockTag(p)}</div>` : ""}
    </article>`;
}

function syncCart() {
  const items = cart.items();
  const count = cart.count();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
  document.querySelectorAll(".card-add[data-add]").forEach((btn) => {
    const inCart = Boolean(items[btn.dataset.add]);
    btn.setAttribute("aria-pressed", String(inCart));
    btn.setAttribute("aria-label", `${inCart ? "Remove" : "Add"} ${btn.dataset.name} ${inCart ? "from" : "to"} cart`);
  });
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function bumpCart() {
  const link = document.querySelector(".cart-link");
  if (!link) return;
  link.classList.remove("bump");
  void link.offsetWidth;
  link.classList.add("bump");
}

function flyToCart(source) {
  const target = document.querySelector(".cart-link");
  if (!source || !target || reducedMotion()) return bumpCart();
  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (!from.width || from.bottom < 0 || from.top > innerHeight) return bumpCart();
  const ghost = document.createElement("img");
  ghost.src = source.currentSrc || source.src;
  ghost.alt = "";
  ghost.className = "fly-ghost";
  Object.assign(ghost.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.append(ghost);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.06, 30 / from.width);
  const animation = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.85 - 30}px) scale(${(1 + end) / 2.4})`, opacity: 0.95, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.25 },
    ],
    { duration: 650, easing: "cubic-bezier(.45, 0, .2, 1)" }
  );
  animation.onfinish = () => {
    ghost.remove();
    bumpCart();
  };
}

let toastEl;
function cartToast({ name, price, img }) {
  if (location.pathname.replace(/\/+$/, "") === "/cart") return;
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "cart-toast";
    toastEl.setAttribute("role", "status");
    document.body.append(toastEl);
    toastEl.addEventListener("click", (e) => { if (e.target.closest(".x")) toastEl.classList.remove("show"); });
    toastEl.addEventListener("animationend", (e) => { if (e.animationName === "drain") toastEl.classList.remove("show"); });
  }
  toastEl.classList.remove("show");
  toastEl.innerHTML = `
    ${img ? `<img src="/img/${esc(img)}?size=thumb" alt="">` : "<span></span>"}
    <div>
      <div class="label">${icons.check.replace(' class="i-check"', "")} Added to cart</div>
      <div class="name">${esc(name)}</div>
      <div class="price num">${esc(price)}</div>
    </div>
    <button class="x" type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div class="actions"><a class="btn btn-secondary btn-sm" href="/cart">View cart (${cart.count()})</a></div>
    <div class="bar"><i></i></div>`;
  void toastEl.offsetWidth;
  toastEl.classList.add("show");
  if (reducedMotion()) setTimeout(() => toastEl.classList.remove("show"), 4500);
}

function initCart() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    e.preventDefault();
    const id = Number(btn.dataset.add);
    const isCard = btn.classList.contains("card-add");
    if (isCard && cart.has(id)) {
      cart.remove(id);
      toastEl?.classList.remove("show");
      return;
    }
    const qty = Math.max(1, Number(btn.dataset.qty) || 1);
    const source = btn.dataset.fly
      ? document.querySelector(btn.dataset.fly)
      : btn.closest(".card")?.querySelector(".card-media img");
    const info = { name: btn.dataset.name, price: btn.dataset.price, img: btn.dataset.img };
    cart.set(id, isCard ? 1 : cart.qty(id) + qty);
    if (isCard) {
      btn.classList.add("just-added");
      btn.addEventListener("animationend", () => btn.classList.remove("just-added"), { once: true });
    }
    flyToCart(source);
    cartToast(info);
  });
  document.addEventListener("cartchange", syncCart);
  window.addEventListener("storage", (e) => { if (e.key === `${KEY}-cart`) syncCart(); });
  syncCart();
}

function initHoverImages() {
  document.addEventListener("mouseover", (e) => {
    const img = e.target.closest?.(".card")?.querySelector("img[data-src]");
    if (!img) return;
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  });
}

function initTheme() {
  document.querySelector(".theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    store.set(`${KEY}-theme`, next);
  });
}

async function initContacts() {
  const cats = await getCategories();
  const footerCats = document.querySelector("[data-footer-categories]");
  if (footerCats) footerCats.innerHTML = cats.map((c) => `<li><a href="/shop/${esc(c.slug)}">${esc(c.name)}</a></li>`).join("");
  const { whatsapp_number, contact_email } = await getSettings();
  document.querySelectorAll("[data-email]").forEach((el) => {
    el.hidden = !contact_email;
    if (contact_email) {
      el.href = mailLink(contact_email);
      if (!el.dataset.keepText) el.textContent = contact_email;
    }
  });
  document.querySelectorAll("[data-wa]").forEach((el) => {
    const link = whatsappLink(whatsapp_number);
    el.hidden = !link;
    if (link) el.href = link;
  });
}

if (document.querySelector(".site-header")) {
  initTheme();
  initCart();
  initHoverImages();
  initContacts();
  reveal();
}
