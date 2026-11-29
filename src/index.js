import { HttpError, json, readJson, slugify, randomId } from "./http.js";
import { requireAdmin, isAuthenticated, login, logoutCookie } from "./auth.js";
import { BRAND } from "./brand.js";
import { paymentMode, normalisePhone, stkPush, stkQuery, parseCallback, simulatedOutcome } from "./mpesa.js";

const MAX_IMAGES = 8;
const MAX_IMAGE_BYTES = 1_900_000;
const MAX_THUMB_BYTES = 400_000;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const TEXT_LIMITS = { name: 120, size_label: 30, style: 40, colour: 40, material: 80, description: 4000 };

export default {
  async fetch(request, env) {
    try {
      return await route(request, env);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, ...err.data }, err.status);
      console.error(err);
      return json({ error: "Server error" }, 500);
    }
  },
};

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;
  let m;

  if (path === "/api/categories" && method === "GET") return json(await listCategories(env, false));
  if (path === "/api/products" && method === "GET") return json(await listProducts(env, { category: url.searchParams.get("category"), admin: false }));
  if ((m = path.match(/^\/api\/products\/([a-z0-9-]+)$/)) && method === "GET") {
    const product = await getProductBySlug(env, m[1]);
    if (!product) throw new HttpError(404, "Product not found");
    return json(product);
  }
  if (path === "/api/settings" && method === "GET") return json({ ...(await publicSettings(env)), payments: paymentMode(env, request) });
  if (path === "/api/orders" && method === "POST") return json(await createOrder(request, env, await readJson(request)), 201);
  if ((m = path.match(/^\/api\/orders\/([A-Z]{2}-[A-Z0-9]{5})$/)) && method === "GET") {
    return json(await orderStatus(request, env, m[1], url.searchParams.get("token")));
  }
  if ((m = path.match(/^\/api\/orders\/([A-Z]{2}-[A-Z0-9]{5})\/pay$/)) && method === "POST") {
    return json(await retryPayment(request, env, m[1], await readJson(request)));
  }
  if ((m = path.match(/^\/api\/mpesa\/callback\/([a-f0-9]{32})$/)) && method === "POST") return mpesaCallback(request, env, m[1]);
  if ((m = path.match(/^\/img\/([a-f0-9]+)$/)) && method === "GET") return serveImage(env, m[1], url.searchParams.get("size") === "thumb");
  if (path === "/sitemap.xml" && method === "GET") return sitemap(env, url.origin);
  if (path === "/robots.txt" && method === "GET") {
    return new Response(`User-agent: *\nDisallow: /admin/\nDisallow: /api/\nDisallow: /cart\n\nSitemap: ${url.origin}/sitemap.xml\n`, {
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  if ((m = path.match(/^\/p\/([a-z0-9-]+)$/)) && method === "GET") return productPage(request, env, m[1]);
  if ((m = path.match(/^\/shop\/([a-z0-9-]+)$/)) && method === "GET") return categoryPage(request, env, m[1]);

  if (path.startsWith("/api/admin")) return adminRoute(request, env, path, method);

  return notFound(request, env);
}

async function adminRoute(request, env, path, method) {
  let m;
  if (path === "/api/admin/login" && method === "POST") {
    const body = await readJson(request);
    const cookie = await login(request, env, body.password);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }
  if (path === "/api/admin/logout" && method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": logoutCookie(request) });
  }
  if (path === "/api/admin/session" && method === "GET") {
    return json({ authenticated: await isAuthenticated(request, env) });
  }

  await requireAdmin(request, env);

  if (path === "/api/admin/products") {
    if (method === "GET") return json(await listProducts(env, { admin: true }));
    if (method === "POST") return json(await createProduct(env, await readJson(request)), 201);
  }
  if ((m = path.match(/^\/api\/admin\/products\/(\d+)$/))) {
    const id = Number(m[1]);
    if (method === "GET") return json(await getProductById(env, id, true));
    if (method === "PUT") return json(await updateProduct(env, id, await readJson(request)));
    if (method === "DELETE") return json(await deleteProduct(env, id));
  }
  if ((m = path.match(/^\/api\/admin\/products\/(\d+)\/images$/)) && method === "POST") {
    return json(await addImage(env, Number(m[1]), request), 201);
  }
  if ((m = path.match(/^\/api\/admin\/products\/(\d+)\/images\/order$/)) && method === "PUT") {
    return json(await reorderImages(env, Number(m[1]), await readJson(request)));
  }
  if ((m = path.match(/^\/api\/admin\/images\/([a-f0-9]+)\/thumb$/)) && method === "PUT") {
    const thumb = await readThumb(await request.formData());
    if (!thumb) throw new HttpError(400, "No thumbnail uploaded");
    await env.DB.prepare("UPDATE images SET thumb = ? WHERE id = ?").bind(thumb, m[1]).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/admin\/images\/([a-f0-9]+)$/)) && method === "DELETE") {
    await env.DB.prepare("DELETE FROM images WHERE id = ?").bind(m[1]).run();
    return json({ ok: true });
  }
  if (path === "/api/admin/categories") {
    if (method === "GET") return json(await listCategories(env, true));
    if (method === "POST") return json(await createCategory(env, await readJson(request)), 201);
  }
  if ((m = path.match(/^\/api\/admin\/categories\/(\d+)$/))) {
    const id = Number(m[1]);
    if (method === "PUT") return json(await updateCategory(env, id, await readJson(request)));
    if (method === "DELETE") return json(await deleteCategory(env, id));
  }
  if (path === "/api/admin/orders" && method === "GET") return json(await listOrders(env));
  if ((m = path.match(/^\/api\/admin\/orders\/(\d+)$/))) {
    const id = Number(m[1]);
    if (method === "PUT") return json(await setOrderStatus(env, id, await readJson(request)));
    if (method === "DELETE") {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM order_items WHERE order_id = ?").bind(id),
        env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(id),
      ]);
      return json({ ok: true });
    }
  }
  if (path === "/api/admin/settings") {
    if (method === "GET") return json({ ...(await publicSettings(env)), payments: paymentMode(env, request) });
    if (method === "PUT") return json({ ...(await updateSettings(env, await readJson(request))), payments: paymentMode(env, request) });
  }
  throw new HttpError(404, "Not found");
}

async function listCategories(env, admin) {
  const filter = admin ? "" : "AND p.published = 1";
  const { results } = await env.DB.prepare(
    `SELECT c.id, c.name, c.slug, c.position,
            COUNT(p.id) AS product_count,
            SUM(CASE WHEN p.stock > 0 THEN 1 ELSE 0 END) AS in_stock_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id ${filter}
      GROUP BY c.id
      ORDER BY c.position, c.name`
  ).all();
  return results.map((c) => ({ ...c, in_stock_count: c.in_stock_count || 0 }));
}

const PRODUCT_COLUMNS = `p.id, p.slug, p.name, p.size_label, p.style, p.colour, p.material, p.description,
  p.price, p.stock, p.published, p.created_at, p.updated_at,
  p.category_id, c.slug AS category_slug, c.name AS category_name`;

function shapeProduct(row, images) {
  return {
    ...row,
    in_stock: row.stock > 0,
    published: row.published === 1,
    images: images.map(({ id, width, height, has_thumb }) => ({ id, width, height, thumb: has_thumb === 1 })),
  };
}

async function attachImages(env, rows) {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const { results } = await env.DB.prepare(
    `SELECT id, product_id, width, height, thumb IS NOT NULL AS has_thumb FROM images
      WHERE product_id IN (${ids.map(() => "?").join(",")})
      ORDER BY position, created_at`
  ).bind(...ids).all();
  const byProduct = new Map();
  for (const img of results) {
    if (!byProduct.has(img.product_id)) byProduct.set(img.product_id, []);
    byProduct.get(img.product_id).push(img);
  }
  return rows.map((r) => shapeProduct(r, byProduct.get(r.id) || []));
}

async function listProducts(env, { category, admin }) {
  const where = [];
  const binds = [];
  if (!admin) where.push("p.published = 1");
  if (category) {
    where.push("c.slug = ?");
    binds.push(category);
  }
  const sql = `SELECT ${PRODUCT_COLUMNS} FROM products p JOIN categories c ON c.id = p.category_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY p.created_at DESC, p.id DESC`;
  const { results } = await env.DB.prepare(sql).bind(...binds).all();
  return attachImages(env, results);
}

async function getProductBySlug(env, slug) {
  const row = await env.DB.prepare(
    `SELECT ${PRODUCT_COLUMNS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.slug = ? AND p.published = 1`
  ).bind(slug).first();
  if (!row) return null;
  return (await attachImages(env, [row]))[0];
}

async function getProductById(env, id) {
  const row = await env.DB.prepare(
    `SELECT ${PRODUCT_COLUMNS} FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
  ).bind(id).first();
  if (!row) throw new HttpError(404, "Product not found");
  return (await attachImages(env, [row]))[0];
}

function cleanText(value, key) {
  const s = value == null ? "" : String(value).trim();
  if (s.length > TEXT_LIMITS[key]) throw new HttpError(400, `${key.replace("_", " ")} is too long (max ${TEXT_LIMITS[key]})`);
  return s;
}

async function validateProduct(env, input, existing = {}) {
  const merged = { ...existing, ...input };
  const out = {};
  for (const key of Object.keys(TEXT_LIMITS)) out[key] = cleanText(merged[key], key);
  if (!out.name) throw new HttpError(400, "Name is required");
  const price = Number(merged.price ?? 0);
  if (!Number.isInteger(price) || price < 0 || price > 10_000_000) throw new HttpError(400, "Price must be a whole number");
  out.price = price;
  const stock = Number(merged.stock ?? 1);
  if (!Number.isInteger(stock) || stock < 0 || stock > 9999) throw new HttpError(400, "Stock must be a whole number from 0 to 9999");
  out.stock = stock;
  out.published = merged.published === false || merged.published === 0 ? 0 : 1;
  const categoryId = Number(merged.category_id);
  const cat = await env.DB.prepare("SELECT id FROM categories WHERE id = ?").bind(categoryId).first();
  if (!cat) throw new HttpError(400, "Choose a valid category");
  out.category_id = categoryId;
  return out;
}

const WRITABLE = ["category_id", "name", "size_label", "style", "colour", "material", "description", "price", "stock", "published"];

async function createProduct(env, input) {
  const data = await validateProduct(env, input);
  const tempSlug = "tmp-" + randomId(6);
  const result = await env.DB.prepare(
    `INSERT INTO products (slug, ${WRITABLE.join(", ")}) VALUES (?, ${WRITABLE.map(() => "?").join(", ")})`
  ).bind(tempSlug, ...WRITABLE.map((k) => data[k])).run();
  const id = result.meta.last_row_id;
  const base = slugify(data.name) || "item";
  await env.DB.prepare("UPDATE products SET slug = ? WHERE id = ?").bind(`${base}-${id}`, id).run();
  return getProductById(env, id);
}

async function updateProduct(env, id, input) {
  const existing = await getProductById(env, id);
  const data = await validateProduct(env, input, existing);
  await env.DB.prepare(
    `UPDATE products SET ${WRITABLE.map((k) => `${k} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`
  ).bind(...WRITABLE.map((k) => data[k]), id).run();
  return getProductById(env, id);
}

async function deleteProduct(env, id) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM images WHERE product_id = ?").bind(id),
    env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id),
  ]);
  return { ok: true };
}

async function addImage(env, productId, request) {
  await getProductById(env, productId);
  const form = await request.formData();
  const file = form.get("file");
  if (!file || typeof file === "string") throw new HttpError(400, "No file uploaded");
  if (!IMAGE_TYPES.has(file.type)) throw new HttpError(400, "Images must be JPEG, PNG or WebP");
  if (file.size > MAX_IMAGE_BYTES) throw new HttpError(400, "Image is larger than 1.9 MB after resizing");
  const { n, maxpos } = await env.DB.prepare(
    "SELECT COUNT(*) AS n, COALESCE(MAX(position), -1) AS maxpos FROM images WHERE product_id = ?"
  ).bind(productId).first();
  if (n >= MAX_IMAGES) throw new HttpError(400, `A product can have at most ${MAX_IMAGES} photos`);
  const width = parseInt(form.get("width"), 10) || null;
  const height = parseInt(form.get("height"), 10) || null;
  const id = randomId(12);
  const thumb = await readThumb(form);
  await env.DB.prepare(
    "INSERT INTO images (id, product_id, position, mime, width, height, bytes, thumb) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).bind(id, productId, maxpos + 1, file.type, width, height, await file.arrayBuffer(), thumb).run();
  await env.DB.prepare("UPDATE products SET updated_at = datetime('now') WHERE id = ?").bind(productId).run();
  return { id, width, height, thumb: thumb != null };
}

async function readThumb(form) {
  const file = form.get("thumb");
  if (!file || typeof file === "string") return null;
  if (file.type !== "image/jpeg" || file.size > MAX_THUMB_BYTES) throw new HttpError(400, "Thumbnail must be a JPEG under 400 KB");
  return file.arrayBuffer();
}

async function reorderImages(env, productId, { ids }) {
  if (!Array.isArray(ids)) throw new HttpError(400, "ids must be an array");
  await env.DB.batch(
    ids.map((imgId, i) => env.DB.prepare("UPDATE images SET position = ? WHERE id = ? AND product_id = ?").bind(i, String(imgId), productId))
  );
  return getProductById(env, productId);
}

async function serveImage(env, id, wantThumb) {
  const toBody = (blob) => (blob instanceof ArrayBuffer ? blob : new Uint8Array(blob));
  if (wantThumb) {
    const small = await env.DB.prepare("SELECT thumb FROM images WHERE id = ? AND thumb IS NOT NULL").bind(id).first();
    if (small) {
      return new Response(toBody(small.thumb), {
        headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" },
      });
    }
  }
  const row = await env.DB.prepare("SELECT mime, bytes FROM images WHERE id = ?").bind(id).first();
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(toBody(row.bytes), {
    headers: { "content-type": row.mime, "cache-control": wantThumb ? "public, max-age=300" : "public, max-age=31536000, immutable" },
  });
}

async function createCategory(env, { name }) {
  const clean = String(name || "").trim();
  if (!clean || clean.length > 40) throw new HttpError(400, "Category name is required (max 40 characters)");
  const slug = slugify(clean);
  if (!slug) throw new HttpError(400, "Category name must contain letters or numbers");
  const exists = await env.DB.prepare("SELECT id FROM categories WHERE slug = ?").bind(slug).first();
  if (exists) throw new HttpError(409, "A category with that name already exists");
  const { maxpos } = await env.DB.prepare("SELECT COALESCE(MAX(position), -1) AS maxpos FROM categories").first();
  await env.DB.prepare("INSERT INTO categories (name, slug, position) VALUES (?, ?, ?)").bind(clean, slug, maxpos + 1).run();
  return listCategories(env, true);
}

async function updateCategory(env, id, { name, position }) {
  const current = await env.DB.prepare("SELECT * FROM categories WHERE id = ?").bind(id).first();
  if (!current) throw new HttpError(404, "Category not found");
  const clean = name == null ? current.name : String(name).trim();
  if (!clean || clean.length > 40) throw new HttpError(400, "Category name is required (max 40 characters)");
  const pos = position == null ? current.position : parseInt(position, 10) || 0;
  await env.DB.prepare("UPDATE categories SET name = ?, position = ? WHERE id = ?").bind(clean, pos, id).run();
  return listCategories(env, true);
}

async function deleteCategory(env, id) {
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ?").bind(id).first();
  if (n > 0) throw new HttpError(409, "Move or delete the products in this category first");
  await env.DB.prepare("DELETE FROM categories WHERE id = ?").bind(id).run();
  return listCategories(env, true);
}

async function publicSettings(env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings").all();
  const out = { whatsapp_number: "", contact_email: "" };
  for (const { key, value } of results) if (key in out) out[key] = value;
  return out;
}

async function updateSettings(env, input) {
  const digits = String(input.whatsapp_number ?? "").replace(/[^\d]/g, "");
  if (digits && (digits.length < 9 || digits.length > 15)) {
    throw new HttpError(400, "WhatsApp number must include the country code, e.g. 254712345678");
  }
  const email = String(input.contact_email ?? "").trim();
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    throw new HttpError(400, "Enter a valid email address");
  }
  const upsert = "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value";
  await env.DB.batch([
    env.DB.prepare(upsert).bind("whatsapp_number", digits),
    env.DB.prepare(upsert).bind("contact_email", email),
  ]);
  return publicSettings(env);
}

const ADMIN_SETTABLE = new Set(["new", "paid", "confirmed", "completed", "cancelled"]);
const SOLD_STATUSES = new Set(["paid", "confirmed", "completed"]);
const ORDERS_PER_HOUR = 40;
const MAX_QTY = 20;
const PAYMENTS_PER_PHONE = 3;
const PHONE_WINDOW_SECONDS = 600;
const HOLD_SECONDS = 300;
const QUERY_AFTER_SECONDS = 20;
const QUERY_EVERY_SECONDS = 8;
const SIMULATED_DELAY_SECONDS = 6;
const FAILED_KEEP_SECONDS = 7 * 24 * 3600;

const nowSeconds = () => Math.floor(Date.now() / 1000);
const marks = (list) => list.map(() => "?").join(",");

function orderRef() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `${BRAND.refPrefix}-` + [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
}

async function callbackToken(env) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(env.SESSION_SECRET || "unset"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode("mpesa-callback")));
  return [...sig.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function heldQuantities(env, ids, exceptOrderId = 0) {
  const { results } = await env.DB.prepare(
    `SELECT oi.product_id, SUM(oi.qty) AS qty FROM order_items oi JOIN orders o ON o.id = oi.order_id
      WHERE o.status = 'pending' AND o.payment_started_at > ? AND o.id != ? AND oi.product_id IN (${marks(ids)})
      GROUP BY oi.product_id`
  ).bind(nowSeconds() - HOLD_SECONDS, exceptOrderId, ...ids).all();
  return new Map(results.map((r) => [r.product_id, r.qty]));
}

function readItems(input) {
  const wanted = new Map();
  for (const raw of Array.isArray(input) ? input : []) {
    const entry = raw && typeof raw === "object" ? raw : { id: raw, qty: 1 };
    const id = Number(entry.id);
    const qty = Number(entry.qty ?? 1);
    if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1) continue;
    wanted.set(id, Math.min((wanted.get(id) || 0) + qty, MAX_QTY));
  }
  return wanted;
}

function moveStock(env, orderId, direction) {
  return env.DB.prepare(
    `UPDATE products SET updated_at = datetime('now'),
            stock = MAX(stock + (? * (SELECT qty FROM order_items WHERE order_id = ? AND product_id = products.id)), 0)
      WHERE id IN (SELECT product_id FROM order_items WHERE order_id = ?)`
  ).bind(direction, orderId, orderId);
}

async function checkPhoneLimit(env, phone) {
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM order_attempts WHERE ip = ? AND at > ?")
    .bind(`phone:${phone}`, nowSeconds() - PHONE_WINDOW_SECONDS).first();
  if (n >= PAYMENTS_PER_PHONE) throw new HttpError(429, "Too many payment requests to this number. Wait a few minutes and try again.");
}

async function startPayment(request, env, mode, order, phone) {
  await env.DB.prepare("INSERT INTO order_attempts (ip, at) VALUES (?, ?)").bind(`phone:${phone}`, nowSeconds()).run();
  const checkoutId = mode === "simulate"
    ? `SIM-${randomId(8)}`
    : await stkPush(env, mode, {
        phone,
        amount: order.total,
        ref: order.ref,
        callbackUrl: `${new URL(request.url).origin}/api/mpesa/callback/${await callbackToken(env)}`,
      });
  await env.DB.prepare(
    `UPDATE orders SET status = 'pending', mpesa_phone = ?, mpesa_checkout_id = ?, payment_note = '',
            payment_started_at = ?, last_query_at = 0, updated_at = datetime('now') WHERE id = ?`
  ).bind(phone, checkoutId, nowSeconds(), order.id).run();
}

async function createOrder(request, env, input) {
  const mode = paymentMode(env, request);
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const now = nowSeconds();
  await env.DB.prepare("DELETE FROM order_attempts WHERE at < ?").bind(now - 3600).run();
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM order_attempts WHERE ip = ?").bind(ip).first();
  if (n >= ORDERS_PER_HOUR) throw new HttpError(429, "Too many orders from this connection. Try again later.");

  const name = String(input.name ?? "").trim();
  const location = String(input.location ?? "").trim();
  const note = String(input.note ?? "").trim();
  if (name.length < 2 || name.length > 80) throw new HttpError(400, "Enter your name");
  if (location.length > 120) throw new HttpError(400, "Delivery location is too long");
  if (note.length > 500) throw new HttpError(400, "Note is too long (max 500 characters)");

  const paying = mode !== "off";
  const phone = paying ? normalisePhone(input.phone) : String(input.phone ?? "").replace(/[^\d]/g, "");
  if (paying && !phone) throw new HttpError(400, "Enter a Safaricom M-Pesa number, for example 0712 345 678");
  if (!paying && (phone.length < 9 || phone.length > 15)) throw new HttpError(400, "Enter a valid phone number");
  if (paying) await checkPhoneLimit(env, phone);

  const wanted = readItems(input.items);
  const ids = [...wanted.keys()];
  if (!ids.length) throw new HttpError(400, "Your cart is empty");
  if (ids.length > 30) throw new HttpError(400, "An order can have at most 30 different items");

  const { results } = await env.DB.prepare(
    `SELECT id, name, price, stock FROM products WHERE published = 1 AND id IN (${marks(ids)})`
  ).bind(...ids).all();
  const found = new Map(results.map((p) => [p.id, p]));
  const held = paying ? await heldQuantities(env, ids) : new Map();
  const free = (id) => Math.max((found.get(id)?.stock || 0) - (held.get(id) || 0), 0);
  const unavailable = ids.filter((id) => free(id) < wanted.get(id));
  if (unavailable.length) {
    throw new HttpError(409, "Some items are no longer available in that quantity", {
      unavailable,
      available: Object.fromEntries(unavailable.map((id) => [id, free(id)])),
    });
  }

  const items = ids.map((id) => ({ ...found.get(id), qty: wanted.get(id) }));
  const total = items.reduce((sum, p) => sum + p.price * p.qty, 0);
  const ref = orderRef();
  const token = randomId(16);
  const result = await env.DB.prepare(
    `INSERT INTO orders (ref, customer_name, phone, location, note, total, status, pay_token, payment_method, mpesa_phone, payment_started_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(ref, name, phone, location, note, total, paying ? "pending" : "new", token, paying ? "mpesa" : "", paying ? phone : "", paying ? now : 0).run();
  const orderId = result.meta.last_row_id;
  await env.DB.batch([
    ...items.map((p) => env.DB.prepare("INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)").bind(orderId, p.id, p.name, p.price, p.qty)),
    env.DB.prepare("INSERT INTO order_attempts (ip, at) VALUES (?, ?)").bind(ip, now),
  ]);

  if (paying) {
    try {
      await startPayment(request, env, mode, { id: orderId, ref, total }, phone);
    } catch (err) {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM order_items WHERE order_id = ?").bind(orderId),
        env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(orderId),
      ]);
      throw err;
    }
  }
  return {
    ref,
    token,
    status: paying ? "pending" : "new",
    total,
    payments: mode,
    items: items.map(({ id, name: itemName, price, qty }) => ({ id, name: itemName, price, qty })),
  };
}

async function findOrder(env, ref, token) {
  const order = await env.DB.prepare("SELECT * FROM orders WHERE ref = ?").bind(ref).first();
  if (!order || !token || order.pay_token !== token) throw new HttpError(404, "Order not found");
  return order;
}

function publicOrder(order) {
  return {
    ref: order.ref,
    status: order.status,
    total: order.total,
    receipt: order.mpesa_receipt,
    note: order.payment_note,
    phone: order.mpesa_phone ? `0${order.mpesa_phone.slice(3)}` : "",
  };
}

async function applyPayment(env, orderId, { ok, receipt = "", note = "", amount = null }) {
  const order = await env.DB.prepare("SELECT id, status, total FROM orders WHERE id = ?").bind(orderId).first();
  if (!order || !["pending", "failed"].includes(order.status)) return;
  const fail = (text) => env.DB.prepare(
    "UPDATE orders SET status = 'failed', payment_note = ?, updated_at = datetime('now') WHERE id = ? AND status = 'pending'"
  ).bind(text, orderId).run();
  if (!ok) return fail(note);
  if (amount != null && amount < order.total) return fail(`M-Pesa reported KSh ${amount}, which is less than the order total.`);

  const { n: alreadySold } = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? AND p.stock < oi.qty"
  ).bind(orderId).first();
  const paidNote = alreadySold ? "Paid, but there was not enough stock left for an item. Check stock and refund if needed." : note;
  const updated = await env.DB.prepare(
    `UPDATE orders SET status = 'paid', mpesa_receipt = ?, payment_note = ?, paid_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ? AND status IN ('pending', 'failed')`
  ).bind(receipt, paidNote, orderId).run();
  if (!updated.meta.changes) return;
  await moveStock(env, orderId, -1).run();
}

async function resolvePending(env, mode, order) {
  const age = nowSeconds() - order.payment_started_at;
  if (mode === "simulate") {
    if (age >= SIMULATED_DELAY_SECONDS) await applyPayment(env, order.id, simulatedOutcome(order.mpesa_phone));
    return;
  }
  const canQuery = mode !== "off" && order.mpesa_checkout_id && age >= QUERY_AFTER_SECONDS &&
    nowSeconds() - order.last_query_at >= QUERY_EVERY_SECONDS;
  if (canQuery) {
    await env.DB.prepare("UPDATE orders SET last_query_at = ? WHERE id = ?").bind(nowSeconds(), order.id).run();
    const result = await stkQuery(env, mode, order.mpesa_checkout_id).catch(() => ({ state: "pending" }));
    if (result.state === "paid") return applyPayment(env, order.id, { ok: true, note: result.note });
    if (result.state === "failed") return applyPayment(env, order.id, { ok: false, note: result.note });
  }
  if (age > HOLD_SECONDS) await applyPayment(env, order.id, { ok: false, note: "The payment request timed out." });
}

async function orderStatus(request, env, ref, token) {
  const order = await findOrder(env, ref, token);
  if (order.status !== "pending") return publicOrder(order);
  await resolvePending(env, paymentMode(env, request), order);
  return publicOrder(await findOrder(env, ref, token));
}

async function retryPayment(request, env, ref, input) {
  const mode = paymentMode(env, request);
  if (mode === "off") throw new HttpError(400, "Online payment is not available");
  const order = await findOrder(env, ref, input.token);
  if (order.status === "pending") throw new HttpError(409, "A payment request is already open on your phone.");
  if (order.status !== "failed") throw new HttpError(409, "This order can no longer be paid for.");

  const phone = input.phone ? normalisePhone(input.phone) : order.mpesa_phone;
  if (!phone) throw new HttpError(400, "Enter a Safaricom M-Pesa number, for example 0712 345 678");
  await checkPhoneLimit(env, phone);

  const { results: items } = await env.DB.prepare(
    `SELECT oi.product_id, oi.qty, p.stock, p.published FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?`
  ).bind(order.id).all();
  const ids = items.map((i) => i.product_id);
  const held = await heldQuantities(env, ids, order.id);
  const unavailable = items
    .filter((i) => !i.published || (i.stock || 0) - (held.get(i.product_id) || 0) < i.qty)
    .map((i) => i.product_id);
  if (unavailable.length) {
    await env.DB.prepare("UPDATE orders SET status = 'failed', payment_note = ? WHERE id = ?").bind("An item in this order has been sold.", order.id).run();
    throw new HttpError(409, "Some items are no longer available", { unavailable });
  }

  try {
    await startPayment(request, env, mode, order, phone);
  } catch (err) {
    const text = err instanceof HttpError ? err.message : "M-Pesa is not available right now.";
    await env.DB.prepare("UPDATE orders SET status = 'failed', payment_note = ?, updated_at = datetime('now') WHERE id = ?").bind(text, order.id).run();
    throw err;
  }
  return publicOrder(await findOrder(env, ref, input.token));
}

async function mpesaCallback(request, env, token) {
  if (token !== (await callbackToken(env))) return json({ error: "Not found" }, 404);
  const result = parseCallback(await request.json().catch(() => null));
  if (result) {
    const order = await env.DB.prepare("SELECT id, status, mpesa_receipt FROM orders WHERE mpesa_checkout_id = ?").bind(result.checkoutId).first();
    if (order?.status === "paid" && result.ok && result.receipt && !order.mpesa_receipt) {
      await env.DB.prepare("UPDATE orders SET mpesa_receipt = ? WHERE id = ?").bind(result.receipt, order.id).run();
    } else if (order) {
      await applyPayment(env, order.id, result);
    }
  }
  return json({ ResultCode: 0, ResultDesc: "Accepted" });
}

async function tidyOrders(env) {
  const now = nowSeconds();
  await env.DB.batch([
    env.DB.prepare(
      "UPDATE orders SET status = 'failed', payment_note = 'The payment request timed out.' WHERE status = 'pending' AND payment_started_at < ?"
    ).bind(now - HOLD_SECONDS - 60),
    env.DB.prepare(
      "DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status = 'failed' AND payment_started_at < ?)"
    ).bind(now - FAILED_KEEP_SECONDS),
    env.DB.prepare("DELETE FROM orders WHERE status = 'failed' AND payment_started_at < ?").bind(now - FAILED_KEEP_SECONDS),
  ]);
}

async function listOrders(env) {
  await tidyOrders(env);
  const { results: orders } = await env.DB.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 300").all();
  if (!orders.length) return [];
  const { results: items } = await env.DB.prepare(
    `SELECT oi.order_id, oi.product_id, oi.name, oi.price, oi.qty, p.stock, p.slug,
            (SELECT id FROM images WHERE product_id = oi.product_id ORDER BY position LIMIT 1) AS image_id
       FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id IN (${marks(orders)})`
  ).bind(...orders.map((o) => o.id)).all();
  const byOrder = new Map();
  for (const item of items) {
    if (!byOrder.has(item.order_id)) byOrder.set(item.order_id, []);
    byOrder.get(item.order_id).push({ ...item, in_stock: (item.stock || 0) > 0, exists: item.slug != null });
  }
  return orders.map(({ pay_token, ...o }) => ({ ...o, items: byOrder.get(o.id) || [] }));
}

async function setOrderStatus(env, id, { status }) {
  if (!ADMIN_SETTABLE.has(status)) throw new HttpError(400, "Unknown order status");
  const order = await env.DB.prepare("SELECT status FROM orders WHERE id = ?").bind(id).first();
  if (!order) throw new HttpError(404, "Order not found");
  const wasSold = SOLD_STATUSES.has(order.status);
  const willSell = SOLD_STATUSES.has(status);
  const statements = [
    env.DB.prepare(
      `UPDATE orders SET status = ?, updated_at = datetime('now'),
              paid_at = CASE WHEN ? = 'paid' AND paid_at IS NULL THEN datetime('now') ELSE paid_at END WHERE id = ?`
    ).bind(status, status, id),
  ];
  if (wasSold !== willSell) statements.push(moveStock(env, id, willSell ? -1 : 1));
  await env.DB.batch(statements);
  return (await listOrders(env)).find((o) => o.id === id);
}

async function sitemap(env, origin) {
  const [{ results: cats }, { results: products }] = await Promise.all([
    env.DB.prepare("SELECT slug FROM categories ORDER BY position").all(),
    env.DB.prepare("SELECT slug, updated_at FROM products WHERE published = 1 ORDER BY id DESC").all(),
  ]);
  const entry = (path, lastmod) => `<url><loc>${origin}${path}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}</url>`;
  const body = [
    entry("/"),
    entry("/shop"),
    ...cats.map((c) => entry(`/shop/${c.slug}`)),
    ...products.map((p) => entry(`/p/${p.slug}`, p.updated_at)),
  ].join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}

async function notFound(request, env) {
  const page = await env.ASSETS.fetch(new Request(new URL("/404", request.url)));
  return new Response(page.body, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
}

async function categoryPage(request, env, slug) {
  const cat = await env.DB.prepare("SELECT name FROM categories WHERE slug = ?").bind(slug).first();
  if (!cat) return notFound(request, env);
  const page = await env.ASSETS.fetch(new Request(new URL("/shop", request.url)));
  return new HTMLRewriter()
    .on("title", { element: (el) => el.setInnerContent(`${cat.name} | ${BRAND.name}`) })
    .transform(page);
}

function measureSummary(p) {
  return [p.size_label, p.style, p.colour].filter(Boolean).join(", ");
}

async function productPage(request, env, slug) {
  const product = await getProductBySlug(env, slug);
  if (!product) return notFound(request, env);
  const origin = new URL(request.url).origin;
  const title = `${product.name} | ${BRAND.name}`;
  const desc = [`KSh ${product.price.toLocaleString("en-US")}`, measureSummary(product)].filter(Boolean).join(". ");
  const image = product.images[0] ? `${origin}/img/${product.images[0].id}` : "";
  const page = await env.ASSETS.fetch(new Request(new URL("/product", request.url)));
  const setContent = (value) => ({ element: (el) => el.setAttribute("content", value) });
  const pageUrl = `${origin}/p/${slug}`;
  const structured = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: desc,
    image: product.images.map((img) => `${origin}/img/${img.id}`),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    offers: {
      "@type": "Offer",
      url: pageUrl,
      price: product.price,
      priceCurrency: "KES",
      availability: product.in_stock ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    },
  }).replace(/</g, "\\u003c");
  return new HTMLRewriter()
    .on("head", {
      element: (el) => el.append(`<link rel="canonical" href="${pageUrl}"><script type="application/ld+json">${structured}</script>`, { html: true }),
    })
    .on("title", { element: (el) => el.setInnerContent(title) })
    .on('meta[name="description"]', setContent(desc))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(desc))
    .on('meta[property="og:image"]', setContent(image))
    .on('meta[property="og:url"]', setContent(`${origin}/p/${slug}`))
    .transform(page);
}
