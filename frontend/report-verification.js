(function (root, factory) {
  const reportVerification = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = reportVerification;
  }

  root.MediBridgeReportVerification = reportVerification;
})(typeof window === 'undefined' ? globalThis : window, function () {
  function isVerified(checkbox) {
    return checkbox?.checked === true;
  }

  function reset(checkbox) {
    if (checkbox) {
      checkbox.checked = false;
    }
  }

  function resetOnEdit(element, checkbox) {
    element?.addEventListener('input', () => reset(checkbox));
  }

  function getPdfStatus(checkbox) {
    return isVerified(checkbox) ? 'Doctor Verification: Completed' : '';
  }

  return {
    getPdfStatus,
    isVerified,
    reset,
    resetOnEdit
  };
});
