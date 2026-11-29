import { HttpError } from "./http.js";
import { BRAND } from "./brand.js";

const BASES = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
};

const RESULT_MESSAGES = {
  1: "Your M-Pesa balance is not enough for this payment.",
  1001: "Your phone has another M-Pesa request open. Wait a minute and try again.",
  1019: "The payment request expired before it was approved.",
  1025: "M-Pesa could not send the request to your phone. Try again.",
  1032: "You cancelled the payment on your phone.",
  1037: "Your phone could not be reached. Check that it is on and has signal, then try again.",
  2001: "The M-Pesa PIN was wrong.",
  9999: "M-Pesa could not send the request to your phone. Try again.",
};

let cached = { token: "", expires: 0, key: "" };

export function paymentMode(env, request) {
  const host = new URL(request.url).hostname;
  if (env.MPESA_ENV === "simulate") return host === "localhost" || host === "127.0.0.1" ? "simulate" : "off";
  const ready = env.MPESA_CONSUMER_KEY && env.MPESA_CONSUMER_SECRET && env.MPESA_SHORTCODE && env.MPESA_PASSKEY;
  if (!ready) return "off";
  return env.MPESA_ENV === "production" ? "production" : "sandbox";
}

export function normalisePhone(input) {
  let digits = String(input ?? "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0")) digits = `254${digits.slice(1)}`;
  else if (digits.length === 9 && /^[17]/.test(digits)) digits = `254${digits}`;
  return /^254[17]\d{8}$/.test(digits) ? digits : null;
}

export function resultMessage(code, fallback) {
  return RESULT_MESSAGES[Number(code)] || fallback || "The payment did not go through.";
}

function timestamp() {
  const eat = new Date(Date.now() + 3 * 3600 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${eat.getUTCFullYear()}${pad(eat.getUTCMonth() + 1)}${pad(eat.getUTCDate())}${pad(eat.getUTCHours())}${pad(eat.getUTCMinutes())}${pad(eat.getUTCSeconds())}`;
}

function credentials(env) {
  const stamp = timestamp();
  return {
    BusinessShortCode: env.MPESA_SHORTCODE,
    Password: btoa(`${env.MPESA_SHORTCODE}${env.MPESA_PASSKEY}${stamp}`),
    Timestamp: stamp,
  };
}

async function accessToken(env, mode) {
  const now = Date.now();
  if (cached.token && cached.key === env.MPESA_CONSUMER_KEY && cached.expires > now + 60_000) return cached.token;
  const res = await fetch(`${BASES[mode]}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { authorization: `Basic ${btoa(`${env.MPESA_CONSUMER_KEY}:${env.MPESA_CONSUMER_SECRET}`)}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    console.error("M-Pesa token error", res.status, JSON.stringify(data));
    throw new HttpError(502, "M-Pesa is not available right now. Try again in a moment.");
  }
  cached = { token: data.access_token, expires: now + Number(data.expires_in || 3000) * 1000, key: env.MPESA_CONSUMER_KEY };
  return cached.token;
}

async function call(env, mode, path, body) {
  const token = await accessToken(env, mode);
  const res = await fetch(`${BASES[mode]}${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

export async function stkPush(env, mode, { phone, amount, ref, callbackUrl }) {
  const { ok, data } = await call(env, mode, "/mpesa/stkpush/v1/processrequest", {
    ...credentials(env),
    TransactionType: env.MPESA_TRANSACTION_TYPE || "CustomerPayBillOnline",
    Amount: amount,
    PartyA: phone,
    PartyB: env.MPESA_PARTY_B || env.MPESA_SHORTCODE,
    PhoneNumber: phone,
    CallBackURL: callbackUrl,
    AccountReference: ref,
    TransactionDesc: BRAND.payDesc,
  });
  if (!ok || data.ResponseCode !== "0" || !data.CheckoutRequestID) {
    console.error("M-Pesa STK error", JSON.stringify(data));
    throw new HttpError(502, "M-Pesa could not send the payment request. Check the phone number and try again.");
  }
  return data.CheckoutRequestID;
}

export async function stkQuery(env, mode, checkoutId) {
  const { data } = await call(env, mode, "/mpesa/stkpushquery/v1/query", { ...credentials(env), CheckoutRequestID: checkoutId });
  if (data.ResultCode === undefined) return { state: "pending" };
  if (String(data.ResultCode) === "0") return { state: "paid", note: "Confirmed by M-Pesa status check" };
  return { state: "failed", note: resultMessage(data.ResultCode, data.ResultDesc) };
}

export function parseCallback(body) {
  const cb = body?.Body?.stkCallback;
  if (!cb?.CheckoutRequestID) return null;
  const items = Object.fromEntries((cb.CallbackMetadata?.Item || []).map((item) => [item.Name, item.Value]));
  const ok = Number(cb.ResultCode) === 0;
  return {
    checkoutId: String(cb.CheckoutRequestID),
    ok,
    note: ok ? "" : resultMessage(cb.ResultCode, cb.ResultDesc),
    receipt: items.MpesaReceiptNumber ? String(items.MpesaReceiptNumber) : "",
    amount: items.Amount == null ? null : Number(items.Amount),
  };
}

export function simulatedOutcome(phone) {
  if (phone.endsWith("0001")) return { ok: false, note: resultMessage(1032) };
  if (phone.endsWith("0002")) return { ok: false, note: resultMessage(1) };
  const receipt = "SIM" + Math.random().toString(36).slice(2, 9).toUpperCase();
  return { ok: true, receipt, note: "Test payment, no money moved" };
}
