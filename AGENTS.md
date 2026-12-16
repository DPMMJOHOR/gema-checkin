# GEMA 2026 Check-In — Project Context

QR check-in system for GEMA (Gerakan Ekoniaga Madani) Johor — **17 Dec 2026, 07:00–13:00, KSL Resort & Hotel JB**. Capacity 440.

## Architecture
- `Code.gs` — Google Apps Script web app (backend). Reads IMPORTRANGE mirror tab `Sheet1`; `WALKIN`, `LOG`, `CONFIG` tabs. Deployed at the `AKfycbzJ08xamyDnwVG7DSuwSjaU8CxNEJR7TF8yc2qJUgHTAHIJkppK_YhXyYUAuzZtyCYjWg/exec` endpoint.
- `index.html` + `js/event-utils.js` — guest UI, hosted on GitHub Pages (`https://dpmmjohor.github.io/gema-checkin/`, auto-publishes from `main`).
- `staff.html` — Urus Setia console (PIN via `STAFF_PIN` Script Property — never commit).
- Sheet: mirror spreadsheet `15TTLK7pKoe9OKKdf-90HNhxI-ns6mERAun_qOB-K7pw`; source form responses `1iF8ZpSD-PcdjqEwNVKnG_HejeNPICU3dt6APxK5TO-s` (`Form Responses 1`).

## Lookup types (classify_ / classifyQuery)
- 12 digits → IC (leading zeros stripped both sides on compare — ICs pasted as numbers lose the 0, still match)
- 9–11 digits → phone (matched by last-9-digit `phoneKey_` — absorbs missing leading 0 / +60)
- ≥3 letters → **name** (token prefix match via `nameHit_`, capped 20 results)
- Multi-match → guest picker; rowRefs prefixed `S<row>` (Sheet1) / `W<row>` (WALKIN)

## CONFIG tab keys
`CHECKIN_OPEN` `2026-12-17 07:00` | `CHECKIN_CLOSE` `13:00` | `WALKIN_MAX` `94` | `EVENT_MAX` `440` (hall ceiling across all attendees). `normDT_` parses ISO + dd/MM + MM/dd + AM/PM — keep it, Sheets auto-converts ISO strings to locale datetimes.

## Data
- `docs/BORANG-GEMA-2026-CLEANED.xlsx` — authoritative 346-row guest list (deduped, normalized; keep-dupes is default, `--dedupe` removes)
- `docs/GEMA-PROBLEMATIC-LIST.xlsx` — flagged rows for counter staff
- `scripts/clean-gema-responses.py`, `scripts/list-problematic-rows.py` — run from repo root; both `os.chdir` to `scripts/` and take `../docs/...` paths
- xlsx files are **gitignored** (personal data — ICs/phones). Keep in Drive only.

## Known data quirks (handled)
- `030604010400` shared by 2 different people (Hajar Haziqah / Rohayat — picker resolves)
- `A1517814`, `60814010107` malformed ICs — findable by name/phone
- `0176930973` shared phone (Mohd Fauzi / Amirah)
- ~47 jemputan rows have name only → name search is their path
- Phones/ICs may display without leading `0` — cosmetic; custom format `0##########` fixes display

## Verify
- `node --test tests/event-utils.test.js` (13 tests)
- `node --check` on a `.js` copy of `Code.gs` for syntax
- Live API test: POST `{"action":"lookup","q":"..."}` to the exec URL (urllib/curl `-L` — Apps Script redirects POST)
- Live sheet export: `.../export?format=xlsx` (sheet is link-shared)
