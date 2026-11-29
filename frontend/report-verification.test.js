const assert = require('node:assert/strict');
const test = require('node:test');

const reportVerification = require('./report-verification.js');

test('unchecked verification blocks the PDF status', () => {
  const checkbox = { checked: false };

  assert.equal(reportVerification.isVerified(checkbox), false);
  assert.equal(reportVerification.getPdfStatus(checkbox), '');
});

test('checked verification is reflected in the PDF status', () => {
  const checkbox = { checked: true };

  assert.equal(reportVerification.isVerified(checkbox), true);
  assert.equal(
    reportVerification.getPdfStatus(checkbox),
    'Doctor Verification: Completed'
  );
});

test('editing the report or patient name clears verification', () => {
  for (const editedField of ['report', 'patient name']) {
    const listeners = {};
    const field = {
      addEventListener(eventName, listener) {
        listeners[eventName] = listener;
      }
    };
    const checkbox = { checked: true };

    reportVerification.resetOnEdit(field, checkbox);
    listeners.input();

    assert.equal(
      checkbox.checked,
      false,
      `editing the ${editedField} should clear verification`
    );
    assert.equal(reportVerification.getPdfStatus(checkbox), '');
  }
});
