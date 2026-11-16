/**
 * LIFT 2027 — "has this email already submitted an abstract?" check.
 *
 * submit.html asks this before it sends an abstract, and when the author leaves the
 * Email field, so a second abstract from the same submitting author is stopped on the page.
 *
 *   GET <web app url>?email=someone@example.org   →   {"exists": true}  or  {"exists": false}
 *
 * It only ever answers yes or no: no names, titles or other answers leave the form.
 *
 * Set-up, in the form's own Apps Script project (the one that sends the confirmation emails):
 *   1. Open the form → ⋮ → Apps Script. Next to "Files" click + → Script, name it
 *      DuplicateCheck, and paste this whole file in. Save.
 *   2. Deploy → New deployment → gear icon → Web app.
 *      Execute as: Me.  Who has access: Anyone.  → Deploy, and allow the permissions it asks for.
 *   3. Copy the Web app URL (it ends in /exec) into DUP_CHECK_URL in submit.html.
 *   4. Test it: open <url>?email=<an address that has submitted> in a browser. It should
 *      show {"exists":true}; a made-up address should show {"exists":false}.
 *
 * After editing this file later, publish the change with Deploy → Manage deployments →
 * pencil → Version: New version → Deploy, so the URL stays the same.
 */

// Leave empty while this script is bound to the form. Only if it lives in a separate
// project, put the form's edit ID here (the long ID in the form's /edit URL).
var LIFT_FORM_ID = '';

function doGet(e) {
  var email = liftNormEmail_(e && e.parameter && e.parameter.email);
  var exists = false;
  if (email) {
    var form = LIFT_FORM_ID ? FormApp.openById(LIFT_FORM_ID) : FormApp.getActiveForm();
    exists = form.getResponses().some(function (r) {
      return liftNormEmail_(r.getRespondentEmail()) === email;
    });
  }
  return ContentService.createTextOutput(JSON.stringify({ exists: exists }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Lower-case and trimmed, with "+tag" suffixes dropped (ada+lift@x.org reaches the same
// inbox as ada@x.org), and dots ignored in Gmail addresses, which Gmail ignores too.
function liftNormEmail_(s) {
  var m = String(s || '').trim().toLowerCase().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!m) return '';
  var local = m[1].split('+')[0];
  var domain = m[2] === 'googlemail.com' ? 'gmail.com' : m[2];
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  return local + '@' + domain;
}
