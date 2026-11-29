import { HttpError } from "./http.js";
import { BRAND } from "./brand.js";

const COOKIE = BRAND.cookie;
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const MAX_ATTEMPTS = 8;
const WINDOW_SECONDS = 15 * 60;

const enc = new TextEncoder();

function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(str) {
  const s = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function secrets(env) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    throw new HttpError(500, "ADMIN_PASSWORD and SESSION_SECRET must be set");
  }
  return { password: env.ADMIN_PASSWORD, secret: env.SESSION_SECRET };
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}

function cookieAttrs(request) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `Path=/; HttpOnly; SameSite=Strict${secure}`;
}

export async function isAuthenticated(request, env) {
  const token = readCookie(request, COOKIE);
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const { secret } = secrets(env);
  const expected = await hmac(secret, payload);
  let given;
  try {
    given = fromB64url(sig);
  } catch {
    return false;
  }
  if (!equalBytes(expected, given)) return false;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return typeof data.exp === "number" && data.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function requireAdmin(request, env) {
  if (!(await isAuthenticated(request, env))) throw new HttpError(401, "Not signed in");
  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) throw new HttpError(403, "Cross-origin request rejected");
  }
}

export async function login(request, env, password) {
  const { password: expected, secret } = secrets(env);
  const ip = request.headers.get("cf-connecting-ip") || "local";
  const now = Math.floor(Date.now() / 1000);

  await env.DB.prepare("DELETE FROM login_attempts WHERE at < ?").bind(now - WINDOW_SECONDS).run();
  const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?").bind(ip).first();
  if (n >= MAX_ATTEMPTS) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");

  const ok = equalBytes(await hmac(secret, String(password ?? "")), await hmac(secret, expected));
  if (!ok) {
    await env.DB.prepare("INSERT INTO login_attempts (ip, at) VALUES (?, ?)").bind(ip, now).run();
    throw new HttpError(401, "Incorrect password");
  }
  await env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?").bind(ip).run();

  const payload = b64url(enc.encode(JSON.stringify({ exp: now + SESSION_SECONDS })));
  const sig = b64url(await hmac(secret, payload));
  return `${COOKIE}=${payload}.${sig}; Max-Age=${SESSION_SECONDS}; ${cookieAttrs(request)}`;
}

export function logoutCookie(request) {
  return `${COOKIE}=; Max-Age=0; ${cookieAttrs(request)}`;
}
