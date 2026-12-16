const test = require("node:test");
const assert = require("node:assert/strict");
const {
  cleanDigits,
  normalizePhone,
  classifyQuery,
  esc,
  maskIC,
  maskPhone,
  phoneKey,
  isWithinWindow,
} = require("../js/event-utils.js");

test("cleanDigits strips dashes, spaces, plus", () => {
  assert.equal(cleanDigits("861003-35-5478"), "861003355478");
  assert.equal(cleanDigits(" 012-345 6789 "), "0123456789");
  assert.equal(cleanDigits("+6012-3456789"), "60123456789");
  assert.equal(cleanDigits(""), "");
  assert.equal(cleanDigits(null), "");
});

test("normalizePhone handles +60/60/0 prefixes", () => {
  assert.equal(normalizePhone("012-3456789"), "0123456789");
  assert.equal(normalizePhone("60123456789"), "0123456789");
  assert.equal(normalizePhone("+60 12-345 6789"), "0123456789");
  assert.equal(normalizePhone("011-2345 6789"), "01123456789");
  assert.equal(normalizePhone("07-2345678"), "072345678");
});

test("classifyQuery: 12 digits = IC", () => {
  assert.deepEqual(classifyQuery("030604010400"), { type: "ic", value: "030604010400" });
  assert.deepEqual(classifyQuery("861003-35-5478"), { type: "ic", value: "861003355478" });
});

test("classifyQuery: 9-11 digits = phone", () => {
  assert.equal(classifyQuery("0123456789").type, "phone");
  assert.equal(classifyQuery("0123456789").value, "0123456789");
  assert.equal(classifyQuery("+60123456789").value, "0123456789");
  assert.equal(classifyQuery("072345678").type, "phone");
});

test("classifyQuery: leading zero IC preserved", () => {
  const r = classifyQuery("030604010400");
  assert.equal(r.type, "ic");
  assert.equal(r.value, "030604010400"); // must not drop the leading 0
});

test("classifyQuery: invalid lengths", () => {
  assert.equal(classifyQuery("123").type, "invalid");
  assert.equal(classifyQuery("12345678").type, "invalid");
  assert.equal(classifyQuery("1234567890123").type, "invalid"); // 13 digits
  assert.equal(classifyQuery("").type, "invalid");
  assert.equal(classifyQuery("ab").type, "invalid"); // too short for a name
});

test("classifyQuery: letters = name search", () => {
  assert.deepEqual(classifyQuery("sharifah fadzilah"),
    { type: "name", value: "SHARIFAH FADZILAH" });
  assert.equal(classifyQuery("abc").type, "name");
  assert.equal(classifyQuery(" alauyah  binti ali@ibrahim ").value, "ALAUYAH BINTI ALI@IBRAHIM");
});

test("esc neutralizes XSS payloads", () => {
  assert.equal(
    esc("<img src=x onerror=alert(1)>"),
    "&lt;img src=x onerror=alert(1)&gt;"
  );
  assert.equal(esc(`a'b"c&d`), "a&#39;b&quot;c&amp;d");
  assert.equal(esc(null), "");
});

test("maskIC keeps first3+last2", () => {
  assert.equal(maskIC("030604010400"), "030********00");
});

test("maskPhone keeps first3+last2", () => {
  assert.equal(maskPhone("0123456789"), "012****89");
});

test("phoneKey: last-9 matching absorbs missing 0 / +60", () => {
  assert.equal(phoneKey("0197341415"), phoneKey("197341415"));   // stored missing 0
  assert.equal(phoneKey("0172704521"), phoneKey("172704521"));   // stored missing 0
  assert.equal(phoneKey("01126258551"), phoneKey("601126258551")); // stored with 60
  assert.equal(phoneKey("012345678"), "012345678");
  assert.notEqual(phoneKey("012345678"), phoneKey("052345678"));
});

test("classifyQuery accepts 9-11 digits without leading 0 as phone", () => {
  assert.equal(classifyQuery("197341415").type, "phone");
  assert.equal(classifyQuery("172704521").type, "phone");
});

test("isWithinWindow bounds", () => {
  const open = "2026-12-17 07:00";
  const close = "2026-12-17 13:00";
  assert.equal(isWithinWindow("2026-12-17 08:30", open, close), true);
  assert.equal(isWithinWindow("2026-12-17 07:00", open, close), true);
  assert.equal(isWithinWindow("2026-12-17 13:00", open, close), true);
  assert.equal(isWithinWindow("2026-12-16 23:59", open, close), false);
  assert.equal(isWithinWindow("2026-12-17 13:01", open, close), false);
  assert.equal(isWithinWindow("2026-12-17 08:30", "", ""), true);
});
