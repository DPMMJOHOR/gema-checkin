/**
 * GEMA 2026 Check-in — shared utilities.
 * Plain functions: globals in the browser (script tag), CommonJS export for node tests.
 * The same normalization rules are duplicated inside Code.gs (Apps Script is single-file).
 */

function cleanDigits(raw) {
  return String(raw || "").replace(/\D/g, "");
}

// Malaysian numbers: 01x mobile (10-11 digits), landline (9-10).
// Accepts +60 / 60 / 0 prefixes, dashes, spaces.
function normalizePhone(raw) {
  let d = cleanDigits(raw);
  if (d.startsWith("60") && d.length >= 10) {
    d = "0" + d.slice(2);
  }
  return d;
}

// IC (MyKad) = exactly 12 digits. Phone = 9-11 digits (any leading form).
function classifyQuery(raw) {
  const digits = cleanDigits(raw);
  if (digits.length === 12) {
    return { type: "ic", value: digits };
  }
  const phone = normalizePhone(digits);
  if (phone.length >= 9 && phone.length <= 11) {
    return { type: "phone", value: phone };
  }
  return { type: "invalid", value: digits };
}

// Last-9-digit key — absorbs missing leading 0 ("197341415") and 60/0 variants.
function phoneKey(raw) {
  const d = normalizePhone(raw);
  return d.length >= 9 ? d.slice(-9) : "";
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// 030604010400 -> 030********00 — recognizable to the owner, useless to a stranger.
function maskIC(ic) {
  const d = cleanDigits(ic);
  if (d.length < 6) return d ? "***" : "";
  return d.slice(0, 3) + "********" + d.slice(-2);
}

function maskPhone(phone) {
  const d = normalizePhone(phone);
  if (d.length < 5) return d ? "***" : "";
  return d.slice(0, 3) + "****" + d.slice(-2);
}

// Window compare on 'yyyy-MM-dd HH:mm' strings (lexicographic == chronological, same TZ).
function isWithinWindow(nowStr, openStr, closeStr) {
  if (openStr && nowStr < openStr) return false;
  if (closeStr && nowStr > closeStr) return false;
  return true;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    cleanDigits,
    normalizePhone,
    classifyQuery,
    esc,
    maskIC,
    maskPhone,
    phoneKey,
    isWithinWindow,
  };
}
