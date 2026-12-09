/**
 * Ashenka & Ravindu — RSVP receiver (Google Apps Script)
 *
 * Saves every RSVP from the invitation website into the "RSVP" tab of:
 * https://docs.google.com/spreadsheets/d/1TyzrJjVd5Lx3zJYKw6w2XO2YT6RJF-rMYkawhtMiU_Q/edit
 *
 * Setup:
 *  1. Open the sheet → Extensions → Apps Script.
 *  2. Delete everything in Code.gs and paste this whole file. Save.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     → Deploy → allow the permissions → copy the Web app URL (ends with /exec).
 *  4. Put that URL in src/invitation.ts → rsvpScriptUrl, then rebuild/push.
 *
 * After editing this script later: Deploy → Manage deployments → ✏️ → Version: New version → Deploy
 * (the URL stays the same).
 */

const SHEET_ID = "1TyzrJjVd5Lx3zJYKw6w2XO2YT6RJF-rMYkawhtMiU_Q";
const TAB_NAME = "RSVP";
const HEADERS = ["Timestamp", "Name", "Attending", "Guests", "Invited as (link name)", "Device"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const name = clean_(p.name);
    if (!name) return json_({ ok: false, error: "Name is required" });

    const attending = p.attending === "no" ? "No" : "Yes";
    const guests = attending === "Yes" ? Math.max(1, Math.min(20, Number(p.guests) || 1)) : 0;

    getSheet_().appendRow([
      new Date(),
      name,
      attending,
      guests,
      clean_(p.invitee),
      clean_(p.userAgent).slice(0, 200),
    ]);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* Open the /exec URL in a browser to check the script is live */
function doGet() {
  return json_({ ok: true, message: "Ashenka & Ravindu RSVP endpoint is running" });
}

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(TAB_NAME);
  if (!sheet) sheet = ss.insertSheet(TAB_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#3b2219")
      .setFontColor("#faf5f2");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 170);
    sheet.setColumnWidth(2, 220);
    sheet.setColumnWidth(5, 220);
  }
  return sheet;
}

/* Strip whitespace and stop values being read as spreadsheet formulas */
function clean_(value) {
  const s = String(value == null ? "" : value).trim().slice(0, 300);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
