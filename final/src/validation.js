// Input validation layer: normalises raw form values, then checks them.
// Returns { value, errors } — the core logic only ever sees normalised input.
(function (root) {
  const ID_PATTERN = /^\d{2}[A-Z]\d{6}$/;              // e.g. 24B032071
  const NAME_PATTERN = /^[\p{L}][\p{L} '\-]*[\p{L}]$/u; // letters (any alphabet), spaces, hyphen, apostrophe
  const NAME_MIN = 2;
  const NAME_MAX = 50;

  function normalize(raw) {
    return {
      studentId: String(raw.studentId ?? '').trim().toUpperCase(), // F5: case-insensitive IDs
      fullName: String(raw.fullName ?? '').trim().replace(/\s+/g, ' '), // F4: trim + collapse spaces
      eventId: String(raw.eventId ?? '').trim(),
    };
  }

  function validate(raw, events) {
    const value = normalize(raw);
    const errors = [];
    if (!ID_PATTERN.test(value.studentId)) {
      errors.push('Student ID must look like 24B032071 (2 digits, 1 letter, 6 digits).');
    }
    if (value.fullName.length < NAME_MIN || value.fullName.length > NAME_MAX) {
      errors.push('Full name must be ' + NAME_MIN + '–' + NAME_MAX + ' characters.');
    } else if (!NAME_PATTERN.test(value.fullName)) {
      errors.push('Full name may contain only letters, spaces, hyphens and apostrophes.'); // F3
    }
    if (!value.eventId) {
      errors.push('Please choose an event.');
    } else if (!events.some((e) => e.id === value.eventId)) {
      errors.push('Selected event does not exist.'); // F1
    }
    return { value, errors };
  }

  const api = { validate, normalize, NAME_MIN, NAME_MAX };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EventValidation = api;
})(this);
