import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const photos = path.join(root, "public", "assets", "images", "products");

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

async function devVar(name) {
  if (process.env[name]) return process.env[name];
  const file = path.join(root, ".dev.vars");
  if (!existsSync(file)) return undefined;
  const line = (await readFile(file, "utf8")).split(/\r?\n/).find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1);
}

const BASE = arg("url", "http://localhost:8788").replace(/\/$/, "");

const PRODUCTS = [
  { name: "Enamel Bangle", category: "enamel-bangles", price: 1500, style: "Enamel", colour: "Multicolour", file: "enamel-bangles-stack.jpg" },
  { name: "Acrylic Bangle", category: "acrylic-bangles", price: 1200, style: "Acrylic", colour: "Multicolour", file: "acrylic-bangles-marbled.jpg" },
  { name: "Cloisonné Wave Bangle", category: "cloisonne-wave-bangles", price: 1800, style: "Cloisonné", colour: "Gold", file: "cloisonne-wave-bangles.jpg" },
  { name: "Rose Lily Arm Cuff", category: "arm-cuffs", price: 2500, style: "Wire", colour: "Pink", file: "arm-cuff-rose-lily.jpg" },
  { name: "Pink Hibiscus Arm Cuff", category: "arm-cuffs", price: 2500, style: "Wire", colour: "Pink", file: "arm-cuff-pink-hibiscus.jpg" },
  { name: "Sun & Moon Arm Cuff", category: "arm-cuffs", price: 2500, style: "Wire", colour: "Gold", file: "arm-cuff-sun-moon.jpg" },
  { name: "Flame Lily Arm Cuff", category: "arm-cuffs", price: 2500, style: "Wire", colour: "Orange", file: "arm-cuff-flame-lily.jpg" },
  { name: "Emerald & Scarlet Arm Cuff", category: "arm-cuffs", price: 2500, style: "Wire", colour: "Green", file: "arm-cuff-emerald-scarlet.jpg" },
];

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

async function main() {
  const password = await devVar("ADMIN_PASSWORD");
  if (!password) throw new Error("ADMIN_PASSWORD not found in environment or .dev.vars");

  const login = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ password }),
  });
  if (!login.ok) throw new Error(`Login failed: ${(await login.json()).error}`);
  const headers = { cookie: login.headers.get("set-cookie").split(";")[0], origin: BASE };

  const categories = await (await fetch(`${BASE}/api/admin/categories`, { headers })).json();
  const existing = new Set((await (await fetch(`${BASE}/api/admin/products`, { headers })).json()).map((p) => p.name));

  for (const item of [...PRODUCTS].reverse()) {
    if (existing.has(item.name)) {
      console.log(`skip    ${item.name}`);
      continue;
    }
    const { file, category, ...fields } = item;
    const res = await fetch(`${BASE}/api/admin/products`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({ ...fields, category_id: categories.find((c) => c.slug === category).id, stock: 5, published: true }),
    });
    const product = await res.json();
    if (!res.ok) throw new Error(`Create failed for ${item.name}: ${product.error}`);

    const buf = await readFile(path.join(photos, file));
    const size = jpegSize(buf) || {};
    const form = new FormData();
    form.append("file", new Blob([buf], { type: "image/jpeg" }), "photo.jpg");
    if (size.width) {
      form.append("width", String(size.width));
      form.append("height", String(size.height));
    }
    const up = await fetch(`${BASE}/api/admin/products/${product.id}/images`, { method: "POST", headers, body: form });
    if (!up.ok) throw new Error(`Upload failed for ${file}: ${(await up.json()).error}`);
    console.log(`added   ${item.name}`);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
