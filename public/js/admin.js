import { esc, formatPrice, plural, sizeChip, styleTag, colourSwatch, stockTag, BRAND } from "./common.js";

const app = document.getElementById("app");
const MAX_SIDE = 1600;
const MAX_BYTES = 1_800_000;
const MAX_PHOTOS = 8;

const ic = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3" y="3" width="8" height="10" rx="1"/><rect x="13" y="3" width="8" height="6" rx="1"/><rect x="13" y="11" width="8" height="10" rx="1"/><rect x="3" y="15" width="8" height="6" rx="1"/></svg>',
  orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></svg>',
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 12V3h9l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

const CONDITION_OPTIONS = ["New with tags", "New without tags", "Excellent", "Good", "Fair"];

const ORDER_STATUS = {
  paid: { label: "Paid", color: "var(--ok)" },
  new: { label: "New, unpaid", color: "var(--indigo)" },
  confirmed: { label: "Confirmed", color: "var(--h2)" },
  completed: { label: "Completed", color: "var(--h0)" },
  pending: { label: "Awaiting payment", color: "var(--warn)" },
  failed: { label: "Payment failed", color: "var(--hidden)" },
  cancelled: { label: "Cancelled", color: "var(--sold)" },
};
const TO_FULFIL = new Set(["paid", "new", "confirmed"]);
const EARNED = new Set(["paid", "confirmed", "completed"]);
const PAYMENT_LABEL = {
  off: { label: "Not set up. Orders are sent to you on WhatsApp or email.", color: "var(--hidden)" },
  simulate: { label: "Test mode on this computer. No money is taken.", color: "var(--warn)" },
  sandbox: { label: "M-Pesa sandbox. Test payments only.", color: "var(--warn)" },
  production: { label: "M-Pesa live. Real payments.", color: "var(--ok)" },
};
const THUMB_SIDE = 640;
let orderFilter = "";

let categories = [];
let dirty = false;
let listFilters = { q: "", category: "", status: "" };

async function req(method, path, body) {
  const opts = { method, headers: { accept: "application/json" }, credentials: "same-origin" };
  if (body instanceof FormData) opts.body = body;
  else if (body !== undefined) {
    opts.headers["content-type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/api/admin/login") {
    renderLogin();
    throw new Error("Signed out");
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

let toastTimer;
function toast(message, isError = false) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.toggle("error", isError);
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), isError ? 5000 : 2400);
}

function statusTag(status) {
  const s = ORDER_STATUS[status] || { label: status, color: "var(--hidden)" };
  return `<span class="tag" style="--c:${s.color}">${esc(s.label)}</span>`;
}

function when(sqlDate) {
  const d = new Date(sqlDate.replace(" ", "T") + "Z");
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const LOW_STOCK = 3;

function issuesOf(p) {
  const issues = [];
  if (!p.images.length) issues.push("No photo");
  if (!p.price) issues.push("No price");
  if (!p.colour) issues.push("No colour");
  return issues;
}

function waLink(phone) {
  const digits = String(phone).replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 && digits.startsWith("0") ? `254${digits.slice(1)}` : digits}`;
}

async function toJpeg(bitmap, maxSide, startQuality, maxBytes) {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
  let quality = startQuality;
  let blob;
  do {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    quality -= 0.1;
  } while (blob.size > maxBytes && quality > 0.4);
  if (blob.size > maxBytes) throw new Error("Photo is too large even after resizing");
  return { blob, width, height };
}

async function uploadPhoto(productId, file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const full = await toJpeg(bitmap, MAX_SIDE, 0.86, MAX_BYTES);
  const thumb = await toJpeg(bitmap, THUMB_SIDE, 0.78, 350_000);
  bitmap.close?.();
  const form = new FormData();
  form.append("file", new File([full.blob], "photo.jpg", { type: "image/jpeg" }));
  form.append("thumb", new File([thumb.blob], "thumb.jpg", { type: "image/jpeg" }));
  form.append("width", full.width);
  form.append("height", full.height);
  return req("POST", `/api/admin/products/${productId}/images`, form);
}

let thumbsRunning = false;
async function backfillThumbs(products) {
  const missing = products.flatMap((p) => p.images).filter((img) => !img.thumb);
  if (!missing.length || thumbsRunning) return;
  thumbsRunning = true;
  let done = 0;
  for (const img of missing) {
    try {
      const bitmap = await createImageBitmap(await (await fetch(`/img/${img.id}`)).blob());
      const { blob } = await toJpeg(bitmap, THUMB_SIDE, 0.78, 350_000);
      bitmap.close?.();
      const form = new FormData();
      form.append("thumb", new File([blob], "thumb.jpg", { type: "image/jpeg" }));
      await req("PUT", `/api/admin/images/${img.id}/thumb`, form);
      img.thumb = true;
      done++;
    } catch {
      break;
    }
  }
  thumbsRunning = false;
  if (done) toast(`${done} ${done === 1 ? "photo" : "photos"} optimised for faster loading`);
}

function confirmLeave() {
  return !dirty || confirm("You have unsaved changes. Leave without saving?");
}

window.addEventListener("beforeunload", (e) => {
  if (dirty) e.preventDefault();
});

async function renderLogin() {
  dirty = false;
  app.innerHTML = `
    <div class="login-screen">
      <div class="login-panel">
        <a class="brand" href="/"><span class="brand-mark">${esc(BRAND.name)}</span><span class="brand-sub">Admin</span></a>
        <form id="login-form" novalidate>
          <div>
            <h1>Sign in</h1>
            <p class="sub">Products, stock and orders.</p>
          </div>
          <label class="field"><span>Password</span>
            <input class="input" type="password" name="password" autocomplete="current-password" required autofocus>
          </label>
          <p class="form-error" id="login-error"></p>
          <button class="btn btn-primary" type="submit">Sign in</button>
        </form>
        <a class="link-arrow" href="/">Back to site</a>
      </div>
      <div class="login-side" id="login-side"></div>
    </div>`;
  const form = document.getElementById("login-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = document.getElementById("login-error");
    err.textContent = "";
    const btn = form.querySelector("button");
    btn.disabled = true;
    try {
      await req("POST", "/api/admin/login", { password: form.password.value });
      await startApp();
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
      form.password.select();
    }
  });
  fetch("/api/products").then((r) => r.json()).then((list) => {
    const p = list.find((x) => x.images.length);
    if (p) document.getElementById("login-side")?.insertAdjacentHTML("beforeend", `<img src="/img/${p.images[0].id}" alt="">`);
  }).catch(() => {});
}

function renderShell() {
  app.innerHTML = `
    <div class="mobile-bar">
      <a class="brand" href="#/dashboard"><span class="brand-mark">${esc(BRAND.name)}</span><span class="brand-sub">Admin</span></a>
      <button class="icon-btn" type="button" id="menu-btn" aria-label="Menu">${ic.menu}</button>
    </div>
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="#/dashboard"><span class="brand-mark">${esc(BRAND.name)}</span><span class="brand-sub">Admin</span></a>
      <nav class="side-nav" aria-label="Admin">
        <a href="#/dashboard" data-nav="dashboard">${ic.home} Dashboard</a>
        <a href="#/orders" data-nav="orders">${ic.orders} Orders <span class="count num" id="new-orders" hidden></span></a>
        <a href="#/products" data-nav="products">${ic.box} Products</a>
        <a href="#/categories" data-nav="categories">${ic.tag} Categories</a>
        <a href="#/settings" data-nav="settings">${ic.gear} Settings</a>
      </nav>
      <div class="side-bottom side-nav">
        <a href="/" target="_blank" rel="noopener">${ic.ext} View site</a>
        <button type="button" id="theme-btn">${ic.moon} Toggle theme</button>
        <button type="button" id="logout-btn">${ic.out} Sign out</button>
      </div>
    </aside>
    <main class="admin-main" id="main"></main>`;

  const sidebar = document.getElementById("sidebar");
  document.getElementById("menu-btn").addEventListener("click", () => sidebar.classList.toggle("open"));
  sidebar.addEventListener("click", (e) => { if (e.target.closest("a")) sidebar.classList.remove("open"); });
  document.getElementById("theme-btn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(`${BRAND.key}-theme`, next); } catch {}
  });
  document.getElementById("logout-btn").addEventListener("click", async () => {
    if (!confirmLeave()) return;
    await req("POST", "/api/admin/logout").catch(() => {});
    dirty = false;
    renderLogin();
  });
}

function setNewOrders(orders) {
  const el = document.getElementById("new-orders");
  if (!el) return;
  const n = orders.filter((o) => TO_FULFIL.has(o.status)).length;
  el.textContent = n;
  el.hidden = n === 0;
}

let currentHash = location.hash;
async function route() {
  if (location.hash !== currentHash && !confirmLeave()) {
    history.replaceState(null, "", currentHash || "#/dashboard");
    return;
  }
  dirty = false;
  currentHash = location.hash;
  const [hash, query = ""] = (location.hash.replace(/^#/, "") || "/dashboard").split("?");
  const section = hash.split("/")[1];
  document.querySelectorAll("[data-nav]").forEach((a) => a.setAttribute("aria-current", a.dataset.nav === section ? "page" : "false"));
  const main = document.getElementById("main");
  if (!main) return;
  const view = document.createElement("div");
  main.replaceChildren(view);
  let m;
  try {
    if (hash === "/dashboard") return await viewDashboard(view);
    if (hash === "/orders") return await viewOrders(view, new URLSearchParams(query));
    if ((m = hash.match(/^\/orders\/(\d+)$/))) return await viewOrder(view, Number(m[1]));
    if (hash === "/products") return await viewProducts(view, new URLSearchParams(query));
    if (hash === "/products/new") return await viewEditor(view, null);
    if ((m = hash.match(/^\/products\/(\d+)$/))) return await viewEditor(view, Number(m[1]));
    if (hash === "/categories") return await viewCategories(view);
    if (hash === "/settings") return await viewSettings(view);
    location.hash = "#/dashboard";
  } catch (ex) {
    if (ex.message !== "Signed out") view.innerHTML = `<p class="form-error">${esc(ex.message)}</p>`;
  }
}

async function loadCategories() {
  categories = await req("GET", "/api/admin/categories");
  return categories;
}

async function viewDashboard(view) {
  view.innerHTML = `<div class="admin-head"><div><h1>Dashboard</h1><p class="sub">Loading…</p></div></div>`;
  const [products, orders] = await Promise.all([req("GET", "/api/admin/products"), req("GET", "/api/admin/orders")]);
  if (!view.isConnected) return;
  setNewOrders(orders);

  const inStock = products.filter((p) => p.in_stock && p.published);
  const soldOut = products.filter((p) => !p.in_stock);
  const hidden = products.filter((p) => !p.published);
  const low = inStock.filter((p) => p.stock <= LOW_STOCK);
  const incomplete = products.filter((p) => issuesOf(p).length);
  const toFulfil = orders.filter((o) => TO_FULFIL.has(o.status));
  const sales = orders.filter((o) => EARNED.has(o.status)).reduce((sum, o) => sum + o.total, 0);
  const recent = orders.filter((o) => o.status !== "failed").slice(0, 6);
  backfillThumbs(products);

  const colours = new Map();
  for (const p of inStock) if (p.colour) colours.set(p.colour, (colours.get(p.colour) || 0) + 1);
  const colourList = [...colours].sort((a, b) => b[1] - a[1]);

  const tile = (n, label, color, href) => `
    <a class="tile" href="${href}" style="--c:${color}"><span class="n num">${n}</span><span class="label">${label}</span></a>`;

  view.innerHTML = `
    <div class="admin-head">
      <div><h1>Dashboard</h1></div>
      <a class="btn btn-primary btn-sm" href="#/products/new">Add product</a>
    </div>
    <div class="dash">
      <div class="tiles">
        ${tile(toFulfil.length, "Orders to fulfil", "var(--primary)", "#/orders?show=fulfil")}
        ${tile(formatPrice(sales), "Sales", "var(--accent)", "#/orders")}
        ${tile(inStock.length, "In stock", "var(--ok)", "#/products?status=in")}
        ${tile(low.length, "Low stock", "var(--warn)", "#/products?status=low")}
        ${tile(soldOut.length, "Sold out", "var(--sold)", "#/products?status=sold")}
        ${tile(hidden.length, "Hidden from site", "var(--hidden)", "#/products?status=hidden")}
      </div>
      <div class="dash-grid">
        <div>
          <section class="panel">
            <div class="panel-head"><h2>Recent orders</h2><a href="#/orders">All orders</a></div>
            ${recent.length ? `<div class="rows">${recent.map((o) => `
              <a href="#/orders/${o.id}">
                <span class="strong num">${esc(o.ref)}</span>
                <span class="grow">${esc(o.customer_name)} <span class="dim">· ${plural(o.items.reduce((n, i) => n + i.qty, 0))} · ${when(o.created_at)}</span></span>
                <span class="num">${formatPrice(o.total)}</span>
                ${statusTag(o.status)}
              </a>`).join("")}</div>` : '<p class="none">No orders yet.</p>'}
          </section>
          <section class="panel">
            <div class="panel-head"><h2>In stock by colour</h2></div>
            ${colourList.length ? `<div class="size-tally">${colourList.map(([c, n]) => `
              <a href="#/products?colour=${encodeURIComponent(c)}">${colourSwatch(c)}<span class="num">${n}</span></a>`).join("")}</div>` : '<p class="none">No products with a colour set are in stock.</p>'}
          </section>
        </div>
        <div>
          <section class="panel">
            <div class="panel-head"><h2>Low stock</h2><small class="num">${low.length}</small></div>
            ${low.length ? `<div class="rows">${low.slice(0, 8).map((p) => `
              <a href="#/products/${p.id}"><span class="grow strong">${esc(p.name)}</span>${stockTag(p)}</a>`).join("")}</div>` : '<p class="none">Nothing is running low.</p>'}
          </section>
          <section class="panel">
            <div class="panel-head"><h2>Incomplete listings</h2><small class="num">${incomplete.length}</small></div>
            ${incomplete.length ? `<div class="rows">${incomplete.slice(0, 10).map((p) => `
              <a href="#/products/${p.id}">
                <span class="grow strong">${esc(p.name)}</span>
                <span class="issues">${issuesOf(p).map((i) => `<span class="tag" style="--c:var(--warn)">${i}</span>`).join("")}</span>
              </a>`).join("")}</div>` : '<p class="none">Every listing has a photo, price and colour.</p>'}
          </section>
        </div>
      </div>
    </div>`;
}

async function viewOrders(view, query) {
  view.innerHTML = `<div class="admin-head"><div><h1>Orders</h1><p class="sub">Loading…</p></div></div>`;
  const orders = await req("GET", "/api/admin/orders");
  if (!view.isConnected) return;
  setNewOrders(orders);
  if (query.has("show")) orderFilter = query.get("show");
  const count = (s) => orders.filter((o) => o.status === s).length;
  const filters = [["", "All except failed payments"], ["fulfil", "To fulfil"], ...Object.entries(ORDER_STATUS).map(([key, s]) => [key, s.label])];
  const matches = (o) => {
    if (orderFilter === "") return o.status !== "failed";
    if (orderFilter === "fulfil") return TO_FULFIL.has(o.status);
    return o.status === orderFilter;
  };

  view.innerHTML = `
    <div class="admin-head">
      <div>
        <h1>Orders</h1>
        <p class="sub num">${Object.keys(ORDER_STATUS).filter(count).map((s) => `<span>${statusTag(s)} ${count(s)}</span>`).join("") || "No orders yet"}</p>
      </div>
    </div>
    <div class="admin-toolbar">
      <select class="select" id="order-filter" aria-label="Show orders">
        ${filters.map(([v, label]) => `<option value="${v}"${orderFilter === v ? " selected" : ""}>${esc(label)}</option>`).join("")}
      </select>
    </div>
    <table class="table orders">
      <thead><tr><th>Order</th><th>Placed</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
      <tbody id="order-rows"></tbody>
    </table>
    <div class="empty" id="no-orders" hidden><h2>No orders here</h2><p>Orders from the cart appear on this page.</p></div>`;

  const rows = document.getElementById("order-rows");
  const draw = () => {
    const list = orders.filter(matches);
    rows.innerHTML = list.map((o) => `
      <tr data-id="${o.id}">
        <td class="ref num">${esc(o.ref)}</td>
        <td class="measures num">${when(o.created_at)}</td>
        <td><div class="pname">${esc(o.customer_name)}</div><div class="pmeta num">${esc(o.phone)}${o.location ? ` · ${esc(o.location)}` : ""}</div></td>
        <td class="num">${o.items.reduce((n, i) => n + i.qty, 0)}</td>
        <td class="c-price num">${formatPrice(o.total)}</td>
        <td class="measures num">${o.mpesa_receipt ? `M-Pesa ${esc(o.mpesa_receipt)}` : o.payment_method === "mpesa" ? "M-Pesa" : "Off site"}</td>
        <td>${statusTag(o.status)}</td>
        <td class="c-go" aria-hidden="true">${ic.right}</td>
      </tr>`).join("");
    document.getElementById("no-orders").hidden = list.length > 0;
    view.querySelector(".table").hidden = list.length === 0;
  };
  draw();
  document.getElementById("order-filter").addEventListener("change", (e) => { orderFilter = e.target.value; draw(); });
  rows.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (tr) location.hash = `#/orders/${tr.dataset.id}`;
  });
}

async function viewOrder(view, id) {
  view.innerHTML = `<p class="sub">Loading…</p>`;
  const orders = await req("GET", "/api/admin/orders");
  if (!view.isConnected) return;
  setNewOrders(orders);
  let order = orders.find((o) => o.id === id);
  if (!order) {
    view.innerHTML = `<a class="back" href="#/orders">${ic.left} Orders</a><p class="form-error">Order not found.</p>`;
    return;
  }

  const btn = (status, label, cls) => `<button class="btn btn-sm ${cls}" type="button" data-status="${status}">${label}</button>`;
  const remove = `<button class="btn btn-sm btn-danger" type="button" data-delete>Delete order</button>`;
  const ACTIONS = {
    pending: () => btn("paid", "Mark as paid", "btn-ok") + btn("cancelled", "Cancel order", "btn-danger"),
    failed: () => btn("paid", "Mark as paid", "btn-ok") + remove,
    paid: () => btn("completed", "Mark completed", "btn-ok") + btn("cancelled", "Cancel order", "btn-danger"),
    new: () => btn("confirmed", "Confirm order", "btn-ok") + btn("cancelled", "Cancel order", "btn-danger"),
    confirmed: () => btn("completed", "Mark completed", "btn-ok") + btn("cancelled", "Cancel order", "btn-danger"),
    completed: () => btn("cancelled", "Cancel order", "btn-danger"),
    cancelled: () => btn("new", "Reopen order", "btn-outline") + remove,
  };
  const HINTS = {
    pending: "The customer has an M-Pesa request open on their phone. Marking as paid marks the items sold.",
    failed: "No money was received. Mark as paid only if you have the M-Pesa message for this order.",
    paid: "Cancelling puts the items back in stock. Send the refund from your M-Pesa yourself.",
    new: "Confirming marks these items as sold.",
    confirmed: "Cancelling puts these items back in stock.",
    completed: "Cancelling puts these items back in stock.",
  };

  const payment = (o) => {
    if (o.payment_method !== "mpesa") return `<p class="none">Not paid on the site. Arrange payment with the customer.</p>`;
    return `
      <dl class="kv">
        <dt>Method</dt><dd>M-Pesa</dd>
        <dt>Number</dt><dd class="num">${esc(o.mpesa_phone)}</dd>
        ${o.mpesa_receipt ? `<dt>Receipt</dt><dd class="num">${esc(o.mpesa_receipt)}</dd>` : ""}
        ${o.paid_at ? `<dt>Paid</dt><dd class="num">${when(o.paid_at)}</dd>` : ""}
        ${o.payment_note ? `<dt>Note</dt><dd>${esc(o.payment_note)}</dd>` : ""}
      </dl>`;
  };

  const draw = () => {
    view.innerHTML = `
      <a class="back" href="#/orders">${ic.left} Orders</a>
      <div class="admin-head">
        <div>
          <h1 class="num">${esc(order.ref)}</h1>
          <p class="sub">${statusTag(order.status)} <span class="num">Placed ${when(order.created_at)}</span></p>
        </div>
      </div>
      <div class="order-detail">
        <section class="panel">
          <div class="panel-head"><h2>Items</h2><small class="num">${order.items.length}</small></div>
          <div>
            ${order.items.map((item) => `
              <div class="order-item">
                <div class="thumb">${item.image_id ? `<img src="/img/${item.image_id}?size=thumb" alt="">` : ""}</div>
                <div>
                  ${item.exists ? `<a class="pname" href="#/products/${item.product_id}">${esc(item.name)}</a>` : `<span class="pname">${esc(item.name)}</span>`}
                  <div class="pmeta">${item.exists ? stockTag({ in_stock: item.in_stock, stock: item.stock }) : '<span class="stock is-hidden">Product deleted</span>'}</div>
                </div>
                <span class="c-price num">${item.qty > 1 ? `${item.qty} x ` : ""}${formatPrice(item.price * item.qty)}</span>
              </div>`).join("")}
          </div>
          <div class="order-total"><span>Total</span><span class="num">${formatPrice(order.total)}</span></div>
        </section>
        <div>
          <section class="panel">
            <h2>Status</h2>
            <div class="order-actions">${ACTIONS[order.status]()}</div>
            ${HINTS[order.status] ? `<p class="none">${HINTS[order.status]}</p>` : ""}
          </section>
          <section class="panel">
            <h2>Payment</h2>
            ${payment(order)}
          </section>
          <section class="panel">
            <h2>Customer</h2>
            <dl class="kv">
              <dt>Name</dt><dd>${esc(order.customer_name)}</dd>
              <dt>Phone</dt><dd class="num">${esc(order.phone)}</dd>
              ${order.location ? `<dt>Deliver to</dt><dd>${esc(order.location)}</dd>` : ""}
              ${order.note ? `<dt>Note</dt><dd>${esc(order.note)}</dd>` : ""}
            </dl>
            <div class="order-actions">
              <a class="btn btn-secondary btn-sm" href="${waLink(order.phone)}" target="_blank" rel="noopener">Message on WhatsApp</a>
              <a class="btn btn-outline btn-sm" href="tel:${esc(order.phone)}">Call</a>
            </div>
          </section>
        </div>
      </div>`;
  };
  draw();

  view.onclick = async (e) => {
    const statusBtn = e.target.closest("[data-status]");
    const deleteBtn = e.target.closest("[data-delete]");
    try {
      if (statusBtn) {
        const next = statusBtn.dataset.status;
        if (next === "cancelled" && !confirm("Cancel this order?")) return;
        if (next === "paid" && !confirm("Mark this order as paid? Only do this if you have received the money.")) return;
        statusBtn.disabled = true;
        order = await req("PUT", `/api/admin/orders/${order.id}`, { status: next });
        toast(`Order set to ${ORDER_STATUS[next].label.toLowerCase()}`);
        draw();
        setNewOrders(await req("GET", "/api/admin/orders"));
      } else if (deleteBtn) {
        if (!confirm(`Delete order ${order.ref}? This cannot be undone.`)) return;
        await req("DELETE", `/api/admin/orders/${order.id}`);
        toast("Order deleted");
        location.hash = "#/orders";
      }
    } catch (ex) {
      toast(ex.message, true);
    }
  };
}

async function viewProducts(view, query) {
  view.innerHTML = `<div class="admin-head"><div><h1>Products</h1><p class="sub">Loading…</p></div></div>`;
  const [products] = await Promise.all([req("GET", "/api/admin/products"), loadCategories()]);
  if (!view.isConnected) return;
  if (query.has("status")) listFilters = { q: "", category: "", status: query.get("status") };
  const colourFilter = query.get("colour");
  if (colourFilter) listFilters = { q: "", category: "", status: "in" };

  const summary = () => `<span>${products.length} total</span><span class="stock">${products.filter((p) => p.in_stock).length} in stock</span>
    <span class="stock is-sold">${products.filter((p) => !p.in_stock).length} sold out</span>
    <span class="stock is-hidden">${products.filter((p) => !p.published).length} hidden</span>`;
  const statusOptions = [["", "All statuses"], ["in", "In stock"], ["low", "Low stock"], ["sold", "Sold out"], ["hidden", "Hidden from site"], ["incomplete", "Incomplete listings"]];

  view.innerHTML = `
    <div class="admin-head">
      <div>
        <h1>Products</h1>
        <p class="sub num" id="summary">${summary()}</p>
      </div>
      <a class="btn btn-primary btn-sm" href="#/products/new">Add product</a>
    </div>
    <div class="admin-toolbar">
      <input class="input" type="search" id="q" placeholder="Search by name" value="${esc(listFilters.q)}" aria-label="Search products">
      <select class="select" id="fcat" aria-label="Category">
        <option value="">All categories</option>
        ${categories.map((c) => `<option value="${c.id}"${String(c.id) === listFilters.category ? " selected" : ""}>${esc(c.name)}</option>`).join("")}
      </select>
      <select class="select" id="fstatus" aria-label="Status">
        ${statusOptions.map(([v, label]) => `<option value="${v}"${listFilters.status === v ? " selected" : ""}>${label}</option>`).join("")}
      </select>
      ${colourFilter ? `<a class="btn btn-outline btn-sm" href="#/products">${colourSwatch(colourFilter)} Clear colour filter</a>` : ""}
    </div>
    <table class="table products">
      <thead><tr><th>Photo</th><th>Product</th><th>${esc(BRAND.size.label)}, ${esc(BRAND.style.label.toLowerCase())}, colour</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr></thead>
      <tbody id="rows"></tbody>
    </table>
    <div class="empty" id="none" hidden><h2>No products</h2><p>Nothing matches the current filters.</p></div>`;

  const rows = document.getElementById("rows");
  const matchesStatus = (p) => {
    switch (listFilters.status) {
      case "in": return p.in_stock;
      case "low": return p.in_stock && p.stock <= LOW_STOCK;
      case "sold": return !p.in_stock;
      case "hidden": return !p.published;
      case "incomplete": return issuesOf(p).length > 0;
      default: return true;
    }
  };
  const draw = () => {
    const q = listFilters.q.trim().toLowerCase();
    const list = products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q)) &&
      (!listFilters.category || String(p.category_id) === listFilters.category) &&
      (!colourFilter || p.colour === colourFilter) &&
      matchesStatus(p)
    );
    rows.innerHTML = list.map((p) => `
      <tr data-id="${p.id}"${p.in_stock ? "" : ' class="is-sold"'}>
        <td class="c-img"><div class="thumb">${p.images[0] ? `<img src="/img/${p.images[0].id}?size=thumb" alt="" loading="lazy">` : ""}</div></td>
        <td class="c-name"><div class="pname">${esc(p.name)}</div><div class="pmeta"><span>${esc(p.category_name)}</span>${stockTag({ in_stock: p.in_stock, stock: p.stock })}${p.published ? "" : '<span class="stock is-hidden">Hidden</span>'}</div></td>
        <td><div class="c-code">${sizeChip(p.size_label)}${styleTag(p.style)}${colourSwatch(p.colour)}</div></td>
        <td class="c-price num">${formatPrice(p.price)}</td>
        <td class="c-stock"><div class="qty" data-stop role="group" aria-label="Stock">
          <button type="button" data-stock="-1" aria-label="One fewer in stock"${p.stock <= 0 ? " disabled" : ""}>${ic.minus}</button>
          <span class="num">${p.stock}</span>
          <button type="button" data-stock="1" aria-label="One more in stock">${ic.plus}</button>
        </div></td>
        <td class="c-vis"><label class="switch" data-stop><input type="checkbox" data-toggle="published"${p.published ? " checked" : ""}><span class="track"></span><span class="switch-text">Visible</span></label></td>
        <td class="c-go" aria-hidden="true">${ic.right}</td>
      </tr>`).join("");
    document.getElementById("none").hidden = list.length > 0;
  };
  draw();

  document.getElementById("q").addEventListener("input", (e) => { listFilters.q = e.target.value; draw(); });
  document.getElementById("fcat").addEventListener("change", (e) => { listFilters.category = e.target.value; draw(); });
  document.getElementById("fstatus").addEventListener("change", (e) => { listFilters.status = e.target.value; draw(); });

  const save = async (id, change, message) => {
    const updated = await req("PUT", `/api/admin/products/${id}`, change);
    products[products.findIndex((p) => p.id === id)] = updated;
    toast(message(updated));
    document.getElementById("summary").innerHTML = summary();
    draw();
  };
  rows.addEventListener("click", async (e) => {
    const step = e.target.closest("[data-stock]");
    if (step) {
      const id = Number(step.closest("tr").dataset.id);
      const p = products.find((x) => x.id === id);
      step.disabled = true;
      try {
        await save(id, { stock: Math.max(0, p.stock + Number(step.dataset.stock)) }, (u) => `${u.name}: ${u.stock} in stock`);
      } catch (ex) {
        toast(ex.message, true);
        draw();
      }
      return;
    }
    if (e.target.closest("[data-stop]")) return;
    const tr = e.target.closest("tr[data-id]");
    if (tr) location.hash = `#/products/${tr.dataset.id}`;
  });
  rows.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-toggle]");
    if (!input) return;
    input.disabled = true;
    try {
      await save(Number(input.closest("tr").dataset.id), { published: input.checked }, (u) => (u.published ? "Visible on site" : "Hidden from site"));
    } catch (ex) {
      input.checked = !input.checked;
      input.disabled = false;
      toast(ex.message, true);
    }
  });
}

function optionList(presets, current) {
  const names = presets.includes(current) || !current ? presets : [current, ...presets];
  return `<option value="">Not set</option>` + names.map((n) => `<option value="${esc(n)}"${n === current ? " selected" : ""}>${esc(n)}</option>`).join("");
}

async function viewEditor(view, id) {
  view.innerHTML = `<p class="sub">Loading…</p>`;
  await loadCategories();
  let product = id ? await req("GET", `/api/admin/products/${id}`) : null;
  if (!view.isConnected) return;
  const p = product || { name: "", size_label: "", style: "", colour: "", material: "", description: "", price: "", stock: 1, published: true, category_id: categories[0]?.id, images: [] };
  let queued = [];

  const val = (v) => (v == null ? "" : esc(v));
  view.innerHTML = `
    <a class="back" href="#/products">${ic.left} Products</a>
    <div class="admin-head">
      <div>
        <h1>${id ? esc(p.name) : "New product"}</h1>
        ${id ? `<p class="sub">${stockTag(p)}<a class="link-arrow" href="/p/${esc(p.slug)}" target="_blank" rel="noopener">View on site ${ic.ext}</a></p>` : ""}
      </div>
    </div>
    <form id="editor" class="editor" novalidate>
      <div>
        <section class="panel">
          <h2>Details</h2>
          <label class="field"><span>Name *</span><input class="input" name="name" required maxlength="120" value="${val(p.name)}"></label>
          <div class="grid-2">
            <label class="field"><span>Category</span>
              <select class="select" name="category_id">${categories.map((c) => `<option value="${c.id}"${c.id === p.category_id ? " selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
            </label>
            <label class="field"><span>${esc(BRAND.size.label)}</span>
              <input class="input" name="size_label" list="size-options" maxlength="30" value="${val(p.size_label)}">
              <span class="converted" data-preview="size"></span>
            </label>
          </div>
          <div class="grid-2">
            <label class="field"><span>${esc(BRAND.style.label)}</span>
              <select class="select" name="style">${optionList(BRAND.style.options, p.style)}</select>
              <span class="converted" data-preview="style"></span>
            </label>
            <label class="field"><span>Colour</span>
              <select class="select" name="colour">${optionList(BRAND.colours.map((c) => c.name), p.colour)}</select>
              <span class="converted" data-preview="colour"></span>
            </label>
          </div>
          <label class="field"><span>Details</span><input class="input" name="material" maxlength="80" value="${val(p.material)}" placeholder="Shown on the product page, for example what it is made of"></label>
          <label class="field"><span>Description</span><textarea class="input" name="description" maxlength="4000">${val(p.description)}</textarea></label>
          <datalist id="size-options">${BRAND.size.options.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>
        </section>
      </div>

      <div>
        <section class="panel">
          <h2>Price and stock</h2>
          <label class="field"><span>Price *</span>
            <div class="with-suffix"><input class="input num" name="price" type="number" min="0" step="1" inputmode="numeric" required value="${val(p.price)}"><em>KSh</em></div>
          </label>
          <label class="field"><span>Number in stock</span>
            <input class="input num" name="stock" type="number" min="0" max="9999" step="1" inputmode="numeric" value="${val(p.stock)}">
            <span class="hint">0 shows the product as sold out.</span>
          </label>
          <label class="switch"><input type="checkbox" name="published"${p.published ? " checked" : ""}><span class="track"></span> Visible on site</label>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Photos</h2><small class="num" id="photo-count"></small></div>
          <div class="photos" id="photos"></div>
          <button class="drop" type="button" id="drop">
            <strong>Add photos</strong>
            <span>JPEG, PNG or WebP. Resized to 1600 px before upload. First photo is the cover.</span>
          </button>
          <input type="file" id="file" accept="image/jpeg,image/png,image/webp" multiple hidden>
        </section>
      </div>
    </form>
    <div class="savebar">
      <span class="msg" id="save-msg">${id ? "" : "Not saved yet"}</span>
      ${id ? `<button class="btn btn-danger btn-sm" type="button" id="delete-btn">Delete</button>` : ""}
      <button class="btn btn-primary btn-sm" type="submit" form="editor" id="save-btn">${id ? "Save changes" : "Create product"}</button>
    </div>`;

  const form = document.getElementById("editor");
  const msg = document.getElementById("save-msg");
  const setMsg = (text, error = false) => { msg.textContent = text; msg.classList.toggle("error", error); };

  const updatePreviews = () => {
    const set = (key, html) => (form.querySelector(`[data-preview="${key}"]`).innerHTML = html);
    set("size", sizeChip(form.size_label.value.trim()));
    set("style", styleTag(form.style.value));
    set("colour", colourSwatch(form.colour.value));
  };
  updatePreviews();

  const markDirty = () => {
    dirty = true;
    setMsg("Unsaved changes");
    updatePreviews();
  };
  form.addEventListener("input", markDirty);
  form.addEventListener("change", markDirty);

  const photosEl = document.getElementById("photos");
  const drawPhotos = () => {
    const saved = product ? product.images : [];
    const total = saved.length + queued.length;
    document.getElementById("photo-count").textContent = `${total} / ${MAX_PHOTOS}`;
    photosEl.innerHTML =
      saved.map((img, i) => `
        <div class="photo">
          <img src="/img/${img.id}?size=thumb" alt="">
          ${i === 0 ? '<span class="cover">Cover</span>' : ""}
          <div class="photo-actions">
            ${i > 0 ? `<button type="button" data-move="${i}" data-dir="-1" aria-label="Move earlier">${ic.left}</button>` : ""}
            ${i < saved.length - 1 ? `<button type="button" data-move="${i}" data-dir="1" aria-label="Move later">${ic.right}</button>` : ""}
            <button type="button" class="del" data-del="${img.id}" aria-label="Delete photo">${ic.trash}</button>
          </div>
        </div>`).join("") +
      queued.map((q, i) => `
        <div class="photo">
          <img src="${q.url}" alt="">
          ${saved.length === 0 && i === 0 ? '<span class="cover">Cover</span>' : ""}
          ${q.uploading ? '<span class="pending">Uploading…</span>' : ""}
          <div class="photo-actions">
            <button type="button" class="del" data-unqueue="${i}" aria-label="Remove photo">${ic.trash}</button>
          </div>
        </div>`).join("");
    document.getElementById("drop").hidden = total >= MAX_PHOTOS;
  };
  drawPhotos();

  const addFiles = async (files) => {
    const room = MAX_PHOTOS - (product ? product.images.length : 0) - queued.length;
    const list = [...files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type)).slice(0, Math.max(0, room));
    if (!list.length) {
      toast(room <= 0 ? `Maximum ${MAX_PHOTOS} photos` : "Choose JPEG, PNG or WebP images", true);
      return;
    }
    if (!product) {
      queued.push(...list.map((file) => ({ file, url: URL.createObjectURL(file) })));
      dirty = true;
      setMsg("Unsaved changes");
      drawPhotos();
      return;
    }
    const pending = list.map((file) => ({ file, url: URL.createObjectURL(file), uploading: true }));
    queued.push(...pending);
    drawPhotos();
    let done = 0;
    for (const item of pending) {
      try {
        product.images.push(await uploadPhoto(product.id, item.file));
        done++;
      } catch (ex) {
        toast(ex.message, true);
      }
      queued = queued.filter((q) => q !== item);
      URL.revokeObjectURL(item.url);
      drawPhotos();
    }
    if (done) toast(done === 1 ? "Photo added" : `${done} photos added`);
  };

  const fileInput = document.getElementById("file");
  const drop = document.getElementById("drop");
  drop.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); addFiles(e.dataTransfer.files); });

  photosEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.dataset.unqueue != null) {
      const [item] = queued.splice(Number(btn.dataset.unqueue), 1);
      URL.revokeObjectURL(item.url);
      drawPhotos();
      return;
    }
    try {
      if (btn.dataset.del) {
        if (!confirm("Delete this photo?")) return;
        await req("DELETE", `/api/admin/images/${btn.dataset.del}`);
        product.images = product.images.filter((img) => img.id !== btn.dataset.del);
        drawPhotos();
        toast("Photo deleted");
      } else if (btn.dataset.move != null) {
        const i = Number(btn.dataset.move);
        const j = i + Number(btn.dataset.dir);
        const ids = product.images.map((img) => img.id);
        [ids[i], ids[j]] = [ids[j], ids[i]];
        product = await req("PUT", `/api/admin/products/${product.id}/images/order`, { ids });
        drawPhotos();
      }
    } catch (ex) {
      toast(ex.message, true);
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      name: form.name.value.trim(),
      category_id: Number(form.category_id.value),
      size_label: form.size_label.value.trim(),
      style: form.style.value,
      colour: form.colour.value,
      material: form.material.value.trim(),
      description: form.description.value.trim(),
      price: form.price.value === "" ? null : Number(form.price.value),
      stock: form.stock.value === "" ? 0 : Number(form.stock.value),
      published: form.published.checked,
    };
    if (!data.name) { setMsg("Name is required", true); form.name.focus(); return; }
    if (data.price == null || !Number.isInteger(data.price) || data.price < 0) { setMsg("Enter a whole-number price", true); form.price.focus(); return; }
    if (!Number.isInteger(data.stock) || data.stock < 0) { setMsg("Enter a whole number in stock", true); form.stock.focus(); return; }

    const saveBtn = document.getElementById("save-btn");
    saveBtn.disabled = true;
    setMsg("Saving…");
    try {
      if (product) {
        product = await req("PUT", `/api/admin/products/${product.id}`, data);
        dirty = false;
        setMsg("Saved");
        toast("Changes saved");
        view.querySelector(".admin-head h1").textContent = product.name;
      } else {
        product = await req("POST", "/api/admin/products", data);
        const toUpload = queued.slice();
        for (let i = 0; i < toUpload.length; i++) {
          setMsg(`Uploading photo ${i + 1} of ${toUpload.length}…`);
          try {
            await uploadPhoto(product.id, toUpload[i].file);
          } catch (ex) {
            toast(ex.message, true);
          }
        }
        dirty = false;
        toast("Product created");
        location.hash = `#/products/${product.id}`;
      }
    } catch (ex) {
      setMsg(ex.message, true);
    } finally {
      saveBtn.disabled = false;
    }
  });

  document.getElementById("delete-btn")?.addEventListener("click", async () => {
    if (!confirm(`Delete "${product.name}" and all its photos? This cannot be undone.`)) return;
    try {
      await req("DELETE", `/api/admin/products/${product.id}`);
      dirty = false;
      toast("Product deleted");
      location.hash = "#/products";
    } catch (ex) {
      toast(ex.message, true);
    }
  });
}

async function viewCategories(view) {
  await loadCategories();
  if (!view.isConnected) return;
  view.innerHTML = '<div id="cat-root"></div>';
  const root = document.getElementById("cat-root");
  const draw = () => {
    root.innerHTML = `
      <div class="admin-head"><div><h1>Categories</h1><p class="sub">Shown in the site menu in this order.</p></div></div>
      <div class="cat-list">
        ${categories.map((c, i) => `
          <div class="cat-item" data-id="${c.id}">
            <div>
              <input class="input" value="${esc(c.name)}" maxlength="40" aria-label="Category name" data-name>
              <div class="meta num">/shop/${esc(c.slug)} · ${c.product_count} ${c.product_count === 1 ? "product" : "products"}</div>
            </div>
            <div class="cat-actions">
              <button class="icon-btn" type="button" data-pos="${i}" data-dir="-1" aria-label="Move up"${i === 0 ? " disabled" : ""}>${ic.up}</button>
              <button class="icon-btn" type="button" data-pos="${i}" data-dir="1" aria-label="Move down"${i === categories.length - 1 ? " disabled" : ""}>${ic.down}</button>
            </div>
            <div class="cat-actions">
              <button class="btn btn-outline btn-sm" type="button" data-save>Rename</button>
              <button class="btn btn-danger btn-sm" type="button" data-delete${c.product_count ? ' disabled title="Category has products"' : ""}>Delete</button>
            </div>
          </div>`).join("")}
      </div>
      <form class="add-cat" id="add-cat">
        <input class="input" name="name" placeholder="New category name" maxlength="40" required aria-label="New category name">
        <button class="btn btn-secondary btn-sm" type="submit">Add category</button>
      </form>`;
  };
  draw();

  root.addEventListener("click", async (e) => {
    const item = e.target.closest(".cat-item");
    if (!item) return;
    const id = Number(item.dataset.id);
    try {
      if (e.target.closest("[data-save]")) {
        categories = await req("PUT", `/api/admin/categories/${id}`, { name: item.querySelector("[data-name]").value });
        toast("Category renamed");
        draw();
      } else if (e.target.closest("[data-delete]")) {
        if (!confirm("Delete this category?")) return;
        categories = await req("DELETE", `/api/admin/categories/${id}`);
        toast("Category deleted");
        draw();
      } else if (e.target.closest("[data-pos]")) {
        const btn = e.target.closest("[data-pos]");
        const i = Number(btn.dataset.pos);
        const j = i + Number(btn.dataset.dir);
        const order = categories.slice();
        [order[i], order[j]] = [order[j], order[i]];
        for (let k = 0; k < order.length; k++) {
          if (order[k].position !== k) categories = await req("PUT", `/api/admin/categories/${order[k].id}`, { position: k });
        }
        draw();
      }
    } catch (ex) {
      toast(ex.message, true);
    }
  });

  root.addEventListener("submit", async (e) => {
    if (e.target.id !== "add-cat") return;
    e.preventDefault();
    try {
      categories = await req("POST", "/api/admin/categories", { name: e.target.name.value });
      toast("Category added");
      draw();
    } catch (ex) {
      toast(ex.message, true);
    }
  });
}

async function viewSettings(view) {
  const settings = await req("GET", "/api/admin/settings");
  if (!view.isConnected) return;
  view.innerHTML = `
    <div class="admin-head"><div><h1>Settings</h1></div></div>
    <form class="panel settings-form" id="settings">
      <h2>Ordering contacts</h2>
      <label class="field"><span>WhatsApp number</span>
        <input class="input num" name="whatsapp_number" inputmode="tel" value="${esc(settings.whatsapp_number)}" placeholder="254712345678">
        <span class="hint">Country code and number, digits only. Leave empty to hide WhatsApp on the site.</span>
      </label>
      <label class="field"><span>Email</span>
        <input class="input" name="contact_email" type="email" value="${esc(settings.contact_email)}" placeholder="name@example.com">
        <span class="hint">Leave empty to hide the email option.</span>
      </label>
      <div><button class="btn btn-primary btn-sm" type="submit">Save</button></div>
    </form>
    <section class="panel settings-form">
      <h2>Online payment</h2>
      <p><span class="tag pay-mode" style="--c:${(PAYMENT_LABEL[settings.payments] || PAYMENT_LABEL.off).color}">${(PAYMENT_LABEL[settings.payments] || PAYMENT_LABEL.off).label}</span></p>
    </section>`;
  const form = document.getElementById("settings");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const saved = await req("PUT", "/api/admin/settings", {
        whatsapp_number: form.whatsapp_number.value,
        contact_email: form.contact_email.value,
      });
      form.whatsapp_number.value = saved.whatsapp_number;
      form.contact_email.value = saved.contact_email;
      toast("Settings saved");
    } catch (ex) {
      toast(ex.message, true);
    }
  });
}

async function startApp() {
  renderShell();
  if (!location.hash) history.replaceState(null, "", "#/dashboard");
  currentHash = location.hash;
  req("GET", "/api/admin/orders").then(setNewOrders).catch(() => {});
  await route();
}

window.addEventListener("hashchange", route);

(async () => {
  try {
    const { authenticated } = await req("GET", "/api/admin/session");
    if (authenticated) await startApp();
    else renderLogin();
  } catch {
    renderLogin();
  }
})();
