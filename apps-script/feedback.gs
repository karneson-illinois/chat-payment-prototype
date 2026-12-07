/** @OnlyCurrentDoc */
/**
 * Chat Payment & Usage prototype: feedback receiver.
 * Paste into Extensions > Apps Script on the "Chat Payment & Usage Prototype Feedback" sheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Each submission adds a row to the Responses tab and emails a copy.
 */
const SHEET_NAME = 'Responses';
const NOTIFY_EMAIL = 'karneson@illinois.edu';
const MAX_LEN = 5000;

function doPost(e) {
  const p = (e && e.parameter) || {};
  const feedback = clean_(p.feedback);
  if (!feedback.trim()) return ContentService.createTextOutput('empty');

  const row = [new Date(), clean_(p.name), feedback, clean_(p.mode), clean_(p.scenario), clean_(p.tab), clean_(p.modal), clean_(p.version), clean_(p.browser), 'New', ''];
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME).appendRow(row);
  } finally {
    lock.releaseLock();
  }

  const who = p.name ? String(p.name).slice(0, 80) : 'a reviewer';
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: 'Prototype feedback from ' + who,
    body: 'Feedback:\n' + String(p.feedback || '') +
      '\n\nMode: ' + (p.mode || '') + ' | Scenario: ' + (p.scenario || '') +
      ' | Tab: ' + (p.tab || '') + ' | Modal: ' + (p.modal || '') +
      '\nVersion: ' + (p.version || '') + ' | Browser: ' + (p.browser || '') +
      '\n\nAll responses: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
  });
  return ContentService.createTextOutput('ok');
}

// Trims length and stops text starting with = + - @ from running as a formula in the sheet.
function clean_(v) {
  v = String(v || '').slice(0, MAX_LEN);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
