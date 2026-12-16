/**
 * GEMA JOHOR 2026 — Event Check-In Backend (Google Apps Script Web App)
 * Sheet : "Form Responses 1" inside "BORANG PENDAFTARAN GEMA (Responses)"
 *
 * DEPLOY: Extensions > Apps Script > Deploy > New deployment > Web app
 *         Execute as: Me  |  Who has access: Anyone
 * SETUP : 1) Run setup() once from the editor.
 *         2) Project Settings > Script Properties > add  STAFF_PIN = <pin>
 *            (never commit the PIN to this repo)
 * WINDOW: Check-in open/close times live in the CONFIG tab (yyyy-MM-dd HH:mm, KL time).
 */

const SHEET_NAME   = "Sheet1"; // tab on the IMPORTRANGE mirror sheet
const LOG_SHEET    = "LOG";
const CONFIG_SHEET = "CONFIG";
const PIN_PROP     = "STAFF_PIN";
const TZ           = "Asia/Kuala_Lumpur";

// 0-based column indexes in the response sheet
const C_IC     = 2;  // NO KAD PENGENALAN
const C_PHONE  = 3;  // NO TELEFON
const C_STATUS = 7;  // STATUS_KEHADIRAN
const C_MASA   = 8;  // MASA_MASUK
const C_NOTES  = 9;  // KAUNTER_NOTES

const WALKIN_SHEET = "WALKIN";     // separate tab for on-site registrations (IMPORTRANGE must never collide)
const WALKIN_FLAG  = "WALK_IN";    // marker in KAUNTER_NOTES for on-site registrations
const WALKIN_MAX_DEFAULT = 94;     // staff-side cap unless CONFIG WALKIN_MAX overrides
const EVENT_MAX_DEFAULT  = 440;    // hall ceiling across ALL attendees (CONFIG EVENT_MAX overrides)

/* ------------------------------ HTTP entry ------------------------------ */

function doGet() {
  return json_({ status: "OK", message: "GEMA 2026 Check-In API Active" });
}

function doPost(e) {
  let payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ status: "ERROR", message: "Permintaan tidak sah." });
  }
  const action = String(payload.action || "").trim();

  try {
    switch (action) {
      case "lookup":        return json_(handleLookup(payload.q));
      case "confirm":       return json_(withLock_(function () { return handleConfirm(payload.q, payload.rowRef); }));
      case "staff_list":    return json_(handleStaffList(payload.pin));
      case "staff_checkin": return json_(withLock_(function () { return handleStaffCheckin(payload.pin, payload.rowIndex, payload.nama); }));
      case "staff_add":     return json_(withLock_(function () { return handleStaffAdd(payload); }));
      case "staff_edit":    return json_(withLock_(function () { return handleStaffEdit(payload); }));
      default:              return json_({ status: "ERROR", message: "Tindakan tidak sah." });
    }
  } catch (err) {
    return json_({ status: "ERROR", message: "Sistem sibuk, sila imbas semula." });
  }
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { status: "ERROR", message: "Sistem sibuk. Sila cuba sebentar lagi." };
  }
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ------------------------------ Guest flow ------------------------------ */

function handleLookup(rawQ) {
  const cls = classify_(rawQ);
  if (cls.type === "invalid") {
    return { status: "INVALID", message: "Sila masukkan No. Telefon atau No. Kad Pengenalan yang sah." };
  }
  const matches = findMatches_(cls);
  if (matches.length === 0) {
    log_("lookup", cls.value, "TIADA", "");
    return { status: "TIADA", message: "Rekod tidak dijumpai. Sila ke Kaunter Semakan / Urus Setia." };
  }
  return {
    status: "FOUND",
    matches: matches.map(function (m) {
      return {
        rowRef: m.rowIndex,
        nama: m.nama,
        ic: maskIC_(m.ic),
        agensi: m.agensi,
        perniagaan: m.perniagaan,
        hadir: m.hadir,
        masa: m.masa
      };
    })
  };
}

function handleConfirm(rawQ, rowRef) {
  const cfg = getConfig_();
  const nowStr = nowKL_();
  if (!isWithinWindow_(nowStr, cfg.open, cfg.close)) {
    log_("confirm", cleanDigits_(rawQ), "DITUTUP", rowRef);
    return { status: "DITUTUP", open: cfg.open, close: cfg.close,
             message: "Pendaftaran masuk hanya dibuka pada " + cfg.open + " hingga " + cfg.close + "." };
  }

  const cls = classify_(rawQ);
  if (cls.type === "invalid") {
    return { status: "INVALID", message: "Input tidak sah." };
  }

  const matches = findMatches_(cls);
  let target = null;
  for (let i = 0; i < matches.length; i++) {
    if (String(matches[i].rowIndex) === String(rowRef)) { target = matches[i]; break; }
  }
  // Reject forged rowRef — must belong to this query's match set.
  if (!target) {
    log_("confirm", cls.value, "ROWREF_DITOLAK", rowRef);
    return { status: "ERROR", message: "Rekod tidak sepadan. Sila semak semula." };
  }

  if (target.hadir) {
    log_("confirm", cls.value, "SUDAH_HADIR", target.rowIndex);
    return { status: "SUDAH_HADIR", nama: target.nama, masa: target.masa, perniagaan: target.perniagaan };
  }

  const stamp = nowFull_();
  const t = resolveRow_(target.rowIndex);
  t.sheet.getRange(t.row, C_STATUS + 1, 1, 3)
       .setValues([["HADIR", stamp, notesFor_(t.sheet, t.row, "QR_SELF")]]);
  SpreadsheetApp.flush();
  log_("confirm", cls.value, "HADIR", target.rowIndex);
  return { status: "HADIR", nama: target.nama, agensi: target.agensi, perniagaan: target.perniagaan, masa: stamp };
}

/* ------------------------------ Staff flow ------------------------------ */

function pinOk_(pin) {
  const expected = PropertiesService.getScriptProperties().getProperty(PIN_PROP);
  return !!expected && String(pin || "") === expected;
}

function handleStaffList(pin) {
  if (!pinOk_(pin)) return { status: "UNAUTHORIZED", message: "PIN Urus Setia tidak sah." };

  const list = [];
  let hadir = 0;
  let walkin = 0;
  collectAttendees_(getSheet_(), "S", list);
  const w = getWalkinSheet_();
  if (w) collectAttendees_(w, "W", list);
  for (let i = 0; i < list.length; i++) {
    if (list[i].hadir) hadir++;
    if (list[i].walkin) walkin++;
  }
  return {
    status: "OK",
    summary: { total: list.length, hadir: hadir, walkin: walkin, walkinMax: walkinMax_(), eventMax: eventMax_() },
    attendees: list
  };
}

// Urus Setia adds a last-minute participant directly — no public QR.
// Rows go to the WALKIN tab (NEVER Sheet1 — the IMPORTRANGE array would
// #REF! when the source sheet grows). Capped by WALKIN_MAX (default 94)
// and EVENT_MAX (default 440) — the hall ceiling across all attendees.
// Requires nama + at least one identifier (telefon OR IC).
function handleStaffAdd(payload) {
  if (!pinOk_(payload.pin)) return { status: "UNAUTHORIZED", message: "PIN Urus Setia tidak sah." };

  const nama = String(payload.nama || "").trim();
  const ic = cleanDigits_(payload.ic);
  const phone = normalizePhone_(payload.telefon);
  const perniagaan = String(payload.perniagaan || "").trim();

  const err = validatePerson_(nama, ic, phone);
  if (err) return err;

  // Duplicate guard — by phone if given, else by IC.
  const dupCls = phone ? { type: "phone", value: phone } : { type: "ic", value: ic };
  const dup = findMatches_(dupCls);
  if (dup.length > 0) {
    return { status: "SUDAH_ADA", nama: dup[0].nama,
             message: "Nombor ini telah berdaftar atas nama " + dup[0].nama + ". Cari nama tersebut dan tekan SAHKAN MASUK." };
  }

  const max = walkinMax_();
  const used = countWalkins_();
  if (used >= max) {
    log_("staff_add", phone || ic, "WALKIN_PENUH", "");
    return { status: "PENUH", message: "Had walk-in (" + max + " orang) telah dicapai." };
  }

  const eMax = eventMax_();
  if (countPreRegistered_() + used >= eMax) {
    log_("staff_add", phone || ic, "DEWAN_PENUH", "");
    return { status: "PENUH", message: "Kapasiti dewan (" + eMax + " orang) telah dicapai." };
  }

  const sheet = getWalkinSheet_(true);
  sheet.appendRow([nowFull_(), nama.toUpperCase(), ic, phone, "", perniagaan, "", "", "", WALKIN_FLAG]);
  SpreadsheetApp.flush();
  const rowIndex = "W" + sheet.getLastRow();
  log_("staff_add", phone || ic, "WALK_IN", rowIndex);
  return { status: "OK", rowIndex: rowIndex, nama: nama.toUpperCase(), baki: max - used - 1 };
}

// Urus Setia corrects attendee details (typo'd IC/phone/nama/perniagaan).
function handleStaffEdit(payload) {
  if (!pinOk_(payload.pin)) return { status: "UNAUTHORIZED", message: "PIN Urus Setia tidak sah." };

  const t = resolveRow_(payload.rowRef);
  if (!t.row || t.row < 2 || t.row > t.sheet.getLastRow()) {
    return { status: "ERROR", message: "Baris tidak sah." };
  }
  const existing = String(t.sheet.getRange(t.row, 2).getDisplayValue() || "").trim();
  if (!existing) return { status: "ERROR", message: "Baris kosong." };

  const nama = String(payload.nama || "").trim();
  const ic = cleanDigits_(payload.ic);
  const phone = normalizePhone_(payload.telefon);
  const perniagaan = String(payload.perniagaan || "").trim();

  const err = validatePerson_(nama, ic, phone);
  if (err) return err;

  // Duplicate guard — ignore this row's own values.
  const self = String(payload.rowRef);
  if (phone) {
    const dup = findMatches_({ type: "phone", value: phone })
      .filter(function (m) { return String(m.rowIndex) !== self; });
    if (dup.length > 0) {
      return { status: "SUDAH_ADA", nama: dup[0].nama,
               message: "No. telefon itu milik " + dup[0].nama + "." };
    }
  }
  if (ic) {
    const dupIc = findMatches_({ type: "ic", value: ic })
      .filter(function (m) { return String(m.rowIndex) !== self; });
    if (dupIc.length > 0) {
      return { status: "SUDAH_ADA", nama: dupIc[0].nama,
               message: "No. IC itu milik " + dupIc[0].nama + "." };
    }
  }

  t.sheet.getRange(t.row, 2).setValue(nama.toUpperCase());       // B nama
  t.sheet.getRange(t.row, C_IC + 1).setValue(ic);                // C ic
  t.sheet.getRange(t.row, C_PHONE + 1).setValue(phone);          // D telefon
  t.sheet.getRange(t.row, 6).setValue(perniagaan);               // F perniagaan
  SpreadsheetApp.flush();
  log_("staff_edit", phone || ic, "EDIT", payload.rowRef);
  return { status: "OK", nama: nama.toUpperCase() };
}

function validatePerson_(nama, ic, phone) {
  if (nama.length < 3) return { status: "ERROR", message: "Nama penuh wajib diisi." };
  if (phone && (phone.length < 9 || phone.length > 11)) {
    return { status: "ERROR", message: "No. telefon tidak sah." };
  }
  if (ic && ic.length !== 12) {
    return { status: "ERROR", message: "No. IC mesti 12 digit (atau kosongkan)." };
  }
  if (!phone && !ic) {
    return { status: "ERROR", message: "Isi sekurang-kurangnya No. Telefon atau No. IC." };
  }
  return null;
}

// Stamps overwrite col J — preserve the WALK_IN marker so walk-ins stay identifiable.
function notesFor_(sheet, row, method) {
  const existing = String(sheet.getRange(row, C_NOTES + 1).getDisplayValue() || "").toUpperCase();
  return existing.indexOf(WALKIN_FLAG) !== -1 ? WALKIN_FLAG + "|" + method : method;
}

function countWalkins_() {
  let n = 0;
  const w = getWalkinSheet_();
  if (w) {
    const data = w.getDataRange().getDisplayValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][1] || "").trim()) n++;
    }
  }
  // Legacy: any WALK_IN-flagged rows still living in Sheet1
  const data = getSheet_().getDataRange().getDisplayValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][C_NOTES] || "").toUpperCase().indexOf(WALKIN_FLAG) !== -1) n++;
  }
  return n;
}

function walkinMax_() {
  const v = parseInt(getConfig_().walkinMax, 10);
  return v > 0 ? v : WALKIN_MAX_DEFAULT;
}

function eventMax_() {
  const v = parseInt(getConfig_().eventMax, 10);
  return v > 0 ? v : EVENT_MAX_DEFAULT;
}

function countPreRegistered_() {
  const data = getSheet_().getDataRange().getDisplayValues();
  let n = 0;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][1] || "").trim()) n++;
  }
  return n;
}

function collectAttendees_(sheet, prefix, list) {
  const data = sheet.getDataRange().getDisplayValues();
  for (let i = 1; i < data.length; i++) {
    const nama = String(data[i][1] || "").trim();
    if (!nama) continue;
    const isWalkin = prefix === "W" ||
      String(data[i][C_NOTES] || "").toUpperCase().indexOf(WALKIN_FLAG) !== -1;
    list.push({
      rowIndex: prefix + (i + 1),
      nama: nama,
      ic: String(data[i][C_IC] || "").trim(),
      telefon: String(data[i][C_PHONE] || "").trim(),
      perniagaan: String(data[i][5] || "").trim(),
      agensi: String(data[i][6] || "").trim(),
      hadir: String(data[i][C_STATUS] || "").trim().toUpperCase() === "HADIR",
      masa: String(data[i][C_MASA] || ""),
      walkin: isWalkin
    });
  }
}

function handleStaffCheckin(pin, rowIndex, expectedNama) {
  if (!pinOk_(pin)) return { status: "UNAUTHORIZED", message: "PIN Urus Setia tidak sah." };

  const t = resolveRow_(rowIndex);
  if (!t.row || t.row < 2 || t.row > t.sheet.getLastRow()) {
    return { status: "ERROR", message: "Baris tidak sah." };
  }
  const nama = String(t.sheet.getRange(t.row, 2).getDisplayValue() || "").trim();
  if (!nama) return { status: "ERROR", message: "Baris kosong." };
  // Guard: source data may have shifted — refuse to stamp the wrong person.
  if (expectedNama && String(expectedNama).trim().toUpperCase() !== nama.toUpperCase()) {
    return { status: "ERROR", message: "Baris telah berubah — muat semula senarai." };
  }

  const stamp = nowFull_();
  t.sheet.getRange(t.row, C_STATUS + 1, 1, 3)
       .setValues([["HADIR", stamp, notesFor_(t.sheet, t.row, "STAFF_OVERRIDE")]]);
  SpreadsheetApp.flush();
  log_("staff_checkin", "-", "HADIR", rowIndex);
  return { status: "HADIR", nama: nama, masa: stamp };
}

/* ------------------------------ Sheet helpers ------------------------------ */

function getSheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Tab '" + SHEET_NAME + "' tidak dijumpai.");
  ensureHeaders_(sheet);
  return sheet;
}

function ensureHeaders_(sheet) {
  if (!String(sheet.getRange(1, C_STATUS + 1).getDisplayValue()).trim()) {
    sheet.getRange(1, C_STATUS + 1, 1, 3)
         .setValues([["STATUS_KEHADIRAN", "MASA_MASUK", "KAUNTER_NOTES"]]);
  }
}

// Walk-in registrations live on their own tab — appending to Sheet1 would
// sit inside/under the IMPORTRANGE array and break it on source growth.
function getWalkinSheet_(create) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(WALKIN_SHEET);
  if (!s && create) {
    s = ss.insertSheet(WALKIN_SHEET);
    s.getRange(1, 1, 1, 10).setValues([[
      "MASA_DAFTAR", "NAMA", "NO_IC", "NO_TELEFON", "CATATAN",
      "PERNIAGAAN", "AGENSI", "STATUS_KEHADIRAN", "MASA_MASUK", "KAUNTER_NOTES"
    ]]);
  }
  return s;
}

// Match by IC (col C) or phone (col D) depending on input type.
// Scans BOTH Sheet1 (IMPORTRANGE mirror, refs "S<row>") and WALKIN (refs "W<row>").
// IC compare strips leading zeros on both sides (ICs stored as numbers lose "0").
function findMatches_(cls) {
  const out = [];
  collectMatches_(getSheet_(), "S", cls, out);
  const w = getWalkinSheet_();
  if (w) collectMatches_(w, "W", cls, out);
  return out;
}

// Name match: every query token must hit a stored name token — exact,
// or as a prefix on either side (covers "FADZILA" -> "FADZILAH" and
// short jemputan names like "HAMLEE" inside longer typed queries).
function nameHit_(stored, query) {
  const st = stored.split(" ");
  const qt = query.split(" ");
  for (let i = 0; i < qt.length; i++) {
    const t = qt[i];
    if (!t) continue;
    let ok = false;
    for (let j = 0; j < st.length; j++) {
      const s = st[j];
      if (s === t || (t.length >= 3 && s.indexOf(t) === 0) || (s.length >= 3 && t.indexOf(s) === 0)) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}

const NAME_MATCH_CAP = 20; // stop a vague query ("MOHD") flooding the picker

function collectMatches_(sheet, prefix, cls, out) {
  const data = sheet.getDataRange().getDisplayValues(); // keeps leading zeros
  const isName = cls.type === "name";
  const col = cls.type === "ic" ? C_IC : C_PHONE;
  for (let i = 1; i < data.length; i++) {
    if (isName && out.length >= NAME_MATCH_CAP) break;
    const stored = isName
      ? normName_(data[i][1])
      : cls.type === "ic"
        ? cleanDigits_(data[i][col]).replace(/^0+/, "")
        : phoneKey_(data[i][col]);
    const wanted = isName
      ? cls.value
      : cls.type === "ic" ? cls.value.replace(/^0+/, "") : phoneKey_(cls.value);
    const hit = isName ? (stored && nameHit_(stored, wanted)) : (stored && stored === wanted);
    if (hit) {
      out.push({
        rowIndex: prefix + (i + 1),
        nama: String(data[i][1] || "-").trim(),
        ic: cleanDigits_(data[i][C_IC]),
        telefon: String(data[i][C_PHONE] || ""),
        perniagaan: String(data[i][5] || "-").trim(),
        agensi: String(data[i][6] || "-").trim(),
        hadir: String(data[i][C_STATUS] || "").trim().toUpperCase() === "HADIR",
        masa: String(data[i][C_MASA] || "")
      });
    }
  }
}

// "W7" -> {sheet: WALKIN, row: 7} ; "S5" or 5 -> {sheet: Sheet1, row: 5}
function resolveRow_(rowRef) {
  const s = String(rowRef == null ? "" : rowRef);
  const isW = s.charAt(0).toUpperCase() === "W";
  const row = parseInt(s.replace(/^[SWsw]/, ""), 10);
  return { sheet: isW ? getWalkinSheet_(true) : getSheet_(), row: row };
}

function getConfig_() {
  const cfg = { open: "", close: "", walkinMax: "", eventMax: "" };
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG_SHEET);
  if (sheet) {
    const v = sheet.getDataRange().getDisplayValues();
    for (let i = 0; i < v.length; i++) {
      const k = String(v[i][0] || "").trim().toUpperCase();
      if (k === "CHECKIN_OPEN")  cfg.open  = normDT_(v[i][1]);
      if (k === "CHECKIN_CLOSE") cfg.close = normDT_(v[i][1]);
      if (k === "WALKIN_MAX")    cfg.walkinMax = String(v[i][1] || "").trim();
      if (k === "EVENT_MAX")     cfg.eventMax = String(v[i][1] || "").trim();
    }
  }
  return cfg;
}

// Normalize config datetimes into padded "yyyy-MM-dd HH:mm" so string
// compare == chronological compare. Sheets may store "2026-12-17 07:00"
// as a real datetime that displays per locale: "17/12/2026 07:00:00"
// (dd/MM) or "12/17/2026 7:00:00 AM" (MM/dd) — handle all three.
function normDT_(s) {
  const raw = String(s || "").trim();
  const p = function (x) { return x.length === 1 ? "0" + x : x; };
  const ampm = /PM/i.test(raw);
  const h24 = function (h) {
    let n = parseInt(h, 10);
    if (/AM/i.test(raw) && n === 12) n = 0;
    if (ampm && n < 12) n += 12;
    return p(String(n));
  };
  let m = raw.match(/(\d{4})-(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{1,2})/);
  if (m) return m[1] + "-" + p(m[2]) + "-" + p(m[3]) + " " + h24(m[4]) + ":" + p(m[5]);
  m = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{1,2})/);
  if (m) {
    let d = m[1], mo = m[2];
    if (parseInt(d, 10) <= 12 && parseInt(mo, 10) > 12) { d = m[2]; mo = m[1]; } // MM/dd locale
    return m[3] + "-" + p(mo) + "-" + p(d) + " " + h24(m[4]) + ":" + p(m[5]);
  }
  return raw;
}

function log_(action, q, result, row) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(LOG_SHEET);
    if (!sheet) return;
    const masked = /^\d+$/.test(String(q)) ? maskIC_(q) : String(q).slice(0, 24);
    sheet.appendRow([nowFull_(), action, masked, String(result), String(row || "")]);
  } catch (e) { /* logging must never break check-in */ }
}

/* ------------------------------ Utils (mirror js/event-utils.js) ------------------------------ */

function cleanDigits_(raw) { return String(raw || "").replace(/\D/g, ""); }

function normalizePhone_(raw) {
  let d = cleanDigits_(raw);
  if (d.indexOf("60") === 0 && d.length >= 10) d = "0" + d.slice(2);
  return d;
}

function normName_(raw) {
  return String(raw || "").toUpperCase()
    .replace(/[^A-Z0-9@ ]/g, " ").replace(/\s+/g, " ").trim();
}

function classify_(raw) {
  const digits = cleanDigits_(raw);
  if (digits.length === 12) return { type: "ic", value: digits };
  const phone = normalizePhone_(digits);
  if (phone.length >= 9 && phone.length <= 11) {
    return { type: "phone", value: phone };
  }
  const name = normName_(raw);
  const letters = name.match(/[A-Z]/g);
  if (letters && letters.length >= 3) {
    return { type: "name", value: name };
  }
  return { type: "invalid", value: digits };
}

// Last-9-digit key — absorbs missing leading 0 and 60/0 variants in stored data.
function phoneKey_(raw) {
  const d = normalizePhone_(raw);
  return d.length >= 9 ? d.slice(-9) : "";
}

function maskIC_(ic) {
  const d = cleanDigits_(ic);
  if (d.length < 6) return d ? "***" : "";
  return d.slice(0, 3) + "********" + d.slice(-2);
}

function isWithinWindow_(nowStr, openStr, closeStr) {
  if (openStr && nowStr < openStr) return false;
  if (closeStr && nowStr > closeStr) return false;
  return true;
}

function nowKL_()   { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd HH:mm"); }
function nowFull_() { return Utilities.formatDate(new Date(), TZ, "dd/MM/yyyy HH:mm:ss"); }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------ Setup (run once) ------------------------------ */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let log = ss.getSheetByName(LOG_SHEET);
  if (!log) log = ss.insertSheet(LOG_SHEET);
  log.getRange(1, 1, 1, 5).setValues([["MASA", "TINDAKAN", "QUERY_MASKED", "HASIL", "BARIS"]]);

  let cfg = ss.getSheetByName(CONFIG_SHEET);
  if (!cfg) cfg = ss.insertSheet(CONFIG_SHEET);
  cfg.getRange(1, 1, 6, 2).setValues([
    ["CHECKIN_OPEN",  "2026-12-17 07:00"],
    ["CHECKIN_CLOSE", "2026-12-17 13:00"],
    ["WALKIN_MAX",    "94"],
    ["EVENT_MAX",     "440"],
    ["", ""],
    ["Nota: format yyyy-MM-dd HH:mm (masa Malaysia). WALKIN_MAX = had daftar di tempat; EVENT_MAX = kapasiti dewan keseluruhan.", ""]
  ]);

  ensureHeaders_(getSheet_());
  getWalkinSheet_(true);
  Logger.log("Setup selesai. Sekarang set STAFF_PIN di Project Settings > Script Properties.");
}
