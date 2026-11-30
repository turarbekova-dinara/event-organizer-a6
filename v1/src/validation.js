// Input validation for the registration form.
(function (root) {
  function validate(input) {
    const errors = [];
    if (!input.studentId || !/^\d{2}[A-Z]\d{6}$/.test(input.studentId)) {
      errors.push('Student ID must look like 24B032071.');
    }
    if (!input.fullName || input.fullName.length < 2) {
      errors.push('Full name is required.');
    }
    if (!input.eventId) {
      errors.push('Please choose an event.');
    }
    return errors;
  }
  const api = { validate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EventValidation = api;
})(this);
