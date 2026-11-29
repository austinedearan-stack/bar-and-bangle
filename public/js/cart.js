import {
  api, esc, formatPrice, cart, getSettings, whatsappLink, mailLink, icons, thumbUrl, plural,
  sizeChip, styleTag, colourSwatch, BRAND,
} from "./common.js";

const root = document.getElementById("cart-root");
const head = document.getElementById("cart-head");
const countEl = document.getElementById("cart-count");
const ORDER_KEY = `${BRAND.key}-last-order`;
const CUSTOMER_KEY = `${BRAND.key}-customer`;
const POLL_MS = 2500;

let products = new Map();
let settings = { payments: "off" };
let busy = false;
let locked = false;
let pollTimer;
let tickTimer;

const paying = () => settings.payments !== "off";

function readJson(storage, key) {
  try { return JSON.parse(storage.getItem(key) || "null"); } catch { return null; }
}

function writeJson(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch {}
}

function saveOrder(order) {
  writeJson(sessionStorage, ORDER_KEY, order);
}

function stopTimers() {
  clearTimeout(pollTimer);
  clearInterval(tickTimer);
}

function modeNote() {
  if (settings.payments === "simulate") return '<span class="tag" style="--c:var(--warn)">Test mode, no money is taken</span>';
  if (settings.payments === "sandbox") return '<span class="tag" style="--c:var(--warn)">M-Pesa sandbox, test payments only</span>';
  return "";
}

function lines() {
  return Object.entries(cart.items()).map(([id, qty]) => {
    const p = products.get(Number(id));
    const usable = p && p.in_stock ? Math.min(qty, p.stock) : 0;
    return { id: Number(id), qty, usable, p };
  });
}

function itemRow({ id, qty, usable, p }) {
  if (!p) {
    return `
      <div class="cart-item is-gone">
        <span class="thumb"></span>
        <div><span class="name">This item is no longer listed</span></div>
        <div class="side"><button class="remove" type="button" data-remove="${id}">Remove</button></div>
      </div>`;
  }
  const gone = usable === 0;
  const short = !gone && usable < qty;
  return `
    <div class="cart-item${gone ? " is-gone" : ""}">
      <a class="thumb" href="/p/${esc(p.slug)}">${p.images[0] ? `<img src="${thumbUrl(p.images[0])}" alt="">` : ""}</a>
      <div>
        <a class="name" href="/p/${esc(p.slug)}">${esc(p.name)}</a>
        <div class="card-tags">${sizeChip(p.size_label)}${styleTag(p.style)}${colourSwatch(p.colour)}${gone ? '<span class="stock is-sold">Sold out</span>' : ""}${short ? `<span class="stock is-low">Only ${p.stock} left</span>` : ""}</div>
        ${gone ? "" : `
          <div class="qty" role="group" aria-label="Quantity">
            <button type="button" data-step="-1" data-id="${id}" aria-label="One fewer"${usable <= 1 ? " disabled" : ""}>${icons.minus}</button>
            <span class="num">${usable}</span>
            <button type="button" data-step="1" data-id="${id}" aria-label="One more"${usable >= p.stock ? " disabled" : ""}>${icons.plus}</button>
          </div>`}
      </div>
      <div class="side">
        <span class="card-price num">${formatPrice(p.price * Math.max(usable, 1))}</span>
        ${usable > 1 ? `<span class="each num">${formatPrice(p.price)} each</span>` : ""}
        <button class="remove" type="button" data-remove="${id}">Remove</button>
      </div>
    </div>`;
}

function renderCart(error = "") {
  stopTimers();
  locked = false;
  head.hidden = false;
  const rows = lines();
  if (!rows.length) {
    countEl.textContent = "Your cart is empty";
    root.innerHTML = `<div class="empty" style="border:0"><h2>Nothing in your cart yet</h2><a class="btn btn-primary" href="/shop">Go to shop</a></div>`;
    return;
  }
  const pieces = rows.reduce((sum, r) => sum + r.usable, 0);
  const unavailable = rows.filter((r) => r.usable === 0).length;
  const total = rows.reduce((sum, r) => sum + (r.p ? r.p.price * r.usable : 0), 0);
  const saved = readJson(localStorage, CUSTOMER_KEY) || {};
  const typed = Object.fromEntries(new FormData(document.getElementById("checkout") || undefined));
  const value = (key) => esc(typed[key] ?? saved[key] ?? "");
  countEl.textContent = plural(rows.reduce((sum, r) => sum + r.qty, 0));

  root.innerHTML = `
    <div class="cart-layout">
      <div class="cart-list">${rows.map(itemRow).join("")}</div>
      <form class="summary" id="checkout" novalidate>
        <h2>${paying() ? "Checkout" : "Order"}</h2>
        <div class="summary-rows num">
          <div><span>${plural(pieces)}</span><span>${formatPrice(total)}</span></div>
          ${unavailable ? `<div><span class="stock is-sold">${unavailable} unavailable, not charged</span></div>` : ""}
        </div>
        <div class="summary-total"><span>Total</span><span class="num">${formatPrice(total)}</span></div>
        <label class="field"><span>Name</span><input class="input" name="name" autocomplete="name" maxlength="80" required value="${value("name")}"></label>
        <label class="field"><span>${paying() ? "M-Pesa phone number" : "Phone"}</span>
          <input class="input num" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required placeholder="0712 345 678" value="${value("phone")}">
          ${paying() ? '<span class="hint">The payment request is sent to this number.</span>' : ""}
        </label>
        <label class="field"><span>Delivery location</span><input class="input" name="location" maxlength="120" placeholder="Town or area" value="${value("location")}"></label>
        <label class="field"><span>Note, optional</span><textarea class="input" name="note" maxlength="500">${value("note")}</textarea></label>
        <p class="form-error" id="checkout-error" role="alert">${esc(error)}</p>
        <button class="btn ${paying() ? "btn-mpesa" : "btn-primary"}" type="submit"${pieces ? "" : " disabled"}>
          ${paying() ? `Pay ${formatPrice(total)} with M-Pesa` : "Place order"}
        </button>
        ${paying() ? modeNote() : '<p class="fine">No payment is taken on this site.</p>'}
      </form>
    </div>`;
}

function orderMessage(order) {
  const out = [`Order ${order.ref}`];
  if (order.receipt) out.push(`M-Pesa receipt: ${order.receipt}`);
  out.push("");
  order.items.forEach((item, i) => out.push(`${i + 1}. ${item.qty} x ${item.name}${item.size ? ` (${item.size})` : ""} - ${formatPrice(item.price * item.qty)}\n${location.origin}/p/${item.slug}`));
  out.push("", `Total${order.status === "paid" ? " paid" : ""}: ${formatPrice(order.total)}`, `Name: ${order.name}`, `Phone: ${order.phone}`);
  if (order.location) out.push(`Deliver to: ${order.location}`);
  if (order.note) out.push(`Note: ${order.note}`);
  return out.join("\n");
}

function itemLines(order) {
  return `
    <div class="cart-list">
      ${order.items.map((item) => `
        <div class="line-item"><span>${sizeChip(item.size)} ${item.qty > 1 ? `<span class="num">${item.qty} x</span> ` : ""}${esc(item.name)}</span><span class="card-price num">${formatPrice(item.price * item.qty)}</span></div>`).join("")}
      <div class="line-item"><strong>Total</strong><strong class="card-price num">${formatPrice(order.total)}</strong></div>
    </div>`;
}

function renderConfirmation(order) {
  stopTimers();
  locked = true;
  head.hidden = true;
  const paid = order.status === "paid";
  const message = orderMessage(order);
  const wa = whatsappLink(settings.whatsapp_number, message);
  const mail = mailLink(settings.contact_email, `Order ${order.ref}`, message);
  const contactLine = paid
    ? "Your order is reserved for you. Message us to arrange delivery."
    : `Send the order on ${wa ? "WhatsApp" : "email"} to confirm it and arrange payment and delivery.`;
  root.innerHTML = `
    <div class="confirm">
      <p class="eyebrow">${paid ? "Payment received" : "Order received"}</p>
      <div class="ref num">${icons.check} ${esc(order.ref)}</div>
      <h1>Thank you, ${esc(order.name.split(" ")[0])}.</h1>
      ${paid ? `
        <dl class="pay-facts num">
          <div><dt>Paid</dt><dd>${formatPrice(order.total)}</dd></div>
          ${order.receipt ? `<div><dt>M-Pesa receipt</dt><dd>${esc(order.receipt)}</dd></div>` : ""}
          <div><dt>From</dt><dd>${esc(order.phone)}</dd></div>
        </dl>` : ""}
      ${wa || mail ? `<p>${contactLine}</p>` : ""}
      <div class="confirm-actions">
        ${wa ? `<a class="btn btn-primary" href="${esc(wa)}" target="_blank" rel="noopener">${icons.whatsapp} ${paid ? "Arrange delivery on WhatsApp" : "Send on WhatsApp"}</a>` : ""}
        ${mail ? `<a class="btn ${wa ? "btn-outline" : "btn-primary"}" href="${esc(mail)}">${icons.mail} ${paid ? "Email us" : "Send by email"}</a>` : ""}
        <a class="btn btn-outline" href="/shop">Back to shop</a>
      </div>
      ${itemLines(order)}
    </div>`;
}

function renderPaying(order) {
  stopTimers();
  locked = true;
  head.hidden = true;
  const started = order.startedAt || Date.now();
  root.innerHTML = `
    <div class="confirm pay-wait">
      <p class="eyebrow">M-Pesa payment</p>
      <div class="pay-status"><span class="pay-spinner" aria-hidden="true"></span><span>Waiting for M-Pesa <span class="num" id="pay-elapsed">0:00</span></span></div>
      <h1>Check your phone</h1>
      <p>Enter your M-Pesa PIN on <strong class="num">${esc(order.phone)}</strong> to pay <strong class="num">${formatPrice(order.total)}</strong>.</p>
      <p class="fine num">Order ${esc(order.ref)} ${modeNote()}</p>
      ${itemLines(order)}
    </div>`;
  const elapsed = document.getElementById("pay-elapsed");
  tickTimer = setInterval(() => {
    const s = Math.floor((Date.now() - started) / 1000);
    elapsed.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }, 1000);
  poll(order);
}

function renderFailed(order, message) {
  stopTimers();
  locked = true;
  head.hidden = true;
  root.innerHTML = `
    <div class="confirm">
      <p class="eyebrow" style="color:var(--sold)">Payment not completed</p>
      <h1>No money was taken</h1>
      <p>${esc(message || "The payment did not go through.")}</p>
      <form class="retry" id="retry" novalidate>
        <label class="field"><span>M-Pesa phone number</span>
          <input class="input num" name="phone" type="tel" inputmode="tel" maxlength="20" required value="${esc(order.phone)}">
        </label>
        <p class="form-error" id="retry-error" role="alert"></p>
        <div class="confirm-actions">
          <button class="btn btn-mpesa" type="submit">Try again, ${formatPrice(order.total)}</button>
          <button class="btn btn-outline" type="button" id="back-to-cart">Back to cart</button>
        </div>
      </form>
      ${itemLines(order)}
    </div>`;
}

function settle(order, status) {
  Object.assign(order, { status: status.status, receipt: status.receipt || "", phone: status.phone || order.phone });
  saveOrder(order);
  if (status.status === "paid") {
    cart.clear();
    renderConfirmation(order);
    window.scrollTo(0, 0);
  } else if (status.status === "pending") {
    renderPaying(order);
  } else {
    renderFailed(order, status.note);
  }
}

function backToCart(message) {
  sessionStorage.removeItem(ORDER_KEY);
  history.replaceState(null, "", "/cart");
  renderCart(message);
}

function poll(order) {
  pollTimer = setTimeout(async () => {
    try {
      const status = await api(`/api/orders/${order.ref}?token=${order.token}`);
      if (status.status !== "pending") return settle(order, status);
    } catch (err) {
      if (err.status === 404) return backToCart("That order could not be found. No money was taken.");
    }
    poll(order);
  }, POLL_MS);
}

function applyShortage(data) {
  for (const id of data.unavailable) {
    const p = products.get(id);
    if (!p) continue;
    p.stock = data.available?.[id] ?? 0;
    p.in_stock = p.stock > 0;
  }
}

async function placeOrder(form) {
  if (busy) return;
  const data = Object.fromEntries(new FormData(form));
  const errorEl = document.getElementById("checkout-error");
  const fail = (text, field) => {
    errorEl.textContent = text;
    form[field]?.focus();
  };
  if (data.name.trim().length < 2) return fail("Enter your name", "name");
  if (data.phone.replace(/\D/g, "").length < 9) return fail("Enter a valid phone number", "phone");

  const items = lines().filter((r) => r.usable > 0).map((r) => ({ id: r.id, qty: r.usable }));
  const button = form.querySelector("button[type=submit]");
  busy = true;
  button.disabled = true;
  errorEl.textContent = "";
  try {
    const res = await api("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ ...data, items }),
    });
    const order = {
      ref: res.ref,
      token: res.token,
      status: res.status,
      total: res.total,
      startedAt: Date.now(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      location: data.location.trim(),
      note: data.note.trim(),
      receipt: "",
      items: res.items.map((item) => {
        const p = products.get(item.id);
        return { ...item, slug: p.slug, size: p.size_label };
      }),
    };
    writeJson(localStorage, CUSTOMER_KEY, { name: order.name, phone: order.phone, location: order.location });
    saveOrder(order);
    history.replaceState(null, "", `/cart?order=${order.ref}`);
    if (order.status === "pending") {
      renderPaying(order);
    } else {
      locked = true;
      cart.clear();
      renderConfirmation(order);
    }
    window.scrollTo(0, 0);
  } catch (err) {
    if (err.status === 409 && err.data?.unavailable) {
      applyShortage(err.data);
      renderCart("Some items sold out or are being paid for by someone else. Your cart has been adjusted.");
    } else {
      errorEl.textContent = err.message;
      button.disabled = false;
    }
  } finally {
    busy = false;
  }
}

async function retry(form, order) {
  if (busy) return;
  const errorEl = document.getElementById("retry-error");
  const button = form.querySelector("button[type=submit]");
  busy = true;
  button.disabled = true;
  errorEl.textContent = "";
  try {
    const status = await api(`/api/orders/${order.ref}/pay`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ token: order.token, phone: form.phone.value }),
    });
    order.startedAt = Date.now();
    settle(order, status);
  } catch (err) {
    if (err.status === 409 && err.data?.unavailable) {
      await loadProducts();
      backToCart("Some items sold out. Your cart has been adjusted.");
    } else {
      errorEl.textContent = err.message;
      button.disabled = false;
    }
  } finally {
    busy = false;
  }
}

async function loadProducts() {
  products = new Map((await api("/api/products")).map((p) => [p.id, p]));
}

async function init() {
  settings = await getSettings();
  try {
    await loadProducts();
  } catch {
    countEl.textContent = "Could not load your cart. Refresh to try again.";
    return;
  }

  root.addEventListener("click", (e) => {
    if (e.target.closest("#back-to-cart")) return backToCart();
    const step = e.target.closest("[data-step]");
    if (step) {
      const id = Number(step.dataset.id);
      const p = products.get(id);
      return cart.set(id, Math.max(1, Math.min(Math.min(cart.qty(id), p.stock) + Number(step.dataset.step), p.stock)));
    }
    const btn = e.target.closest("[data-remove]");
    if (!btn) return;
    const id = Number(btn.dataset.remove);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return cart.remove(id);
    btn.closest(".cart-item").classList.add("leaving");
    setTimeout(() => cart.remove(id), 200);
  });
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "checkout") placeOrder(e.target);
    if (e.target.id === "retry") retry(e.target, readJson(sessionStorage, ORDER_KEY));
  });
  document.addEventListener("cartchange", () => { if (!busy && !locked) renderCart(); });

  const ref = new URLSearchParams(location.search).get("order");
  const last = readJson(sessionStorage, ORDER_KEY);
  if (!ref || last?.ref !== ref) return renderCart();
  if (last.status === "paid" || last.status === "new") return renderConfirmation(last);
  try {
    settle(last, await api(`/api/orders/${last.ref}?token=${last.token}`));
  } catch {
    backToCart();
  }
}

init();
