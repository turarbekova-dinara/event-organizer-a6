// Core registration logic.
(function (root) {
  const validation = typeof module !== 'undefined' && module.exports ? require('./validation.js') : root.EventValidation;

  function register(events, input) {
    const errors = validation.validate(input);
    if (errors.length > 0) {
      return { ok: false, code: 'VALIDATION_ERROR', message: errors.join(' ') };
    }
    const event = events.find((e) => e.id === input.eventId);
    if (event.status === 'closed') {
      return { ok: false, code: 'EVENT_CLOSED', message: 'Registration for ' + event.title + ' is closed.' };
    }
    if (event.registered.includes(input.studentId)) {
      return { ok: false, code: 'DUPLICATE', message: 'You are already registered for ' + event.title + '.' };
    }
    if (event.registered.length >= event.capacity) {
      return { ok: false, code: 'EVENT_FULL', message: event.title + ' is full.' };
    }
    event.registered.push(input.studentId);
    return {
      ok: true,
      code: 'REGISTERED',
      message: input.fullName + ' is registered for ' + event.title + '. Seats left: ' + (event.capacity - event.registered.length),
    };
  }

  const api = { register };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EventRegistration = api;
})(this);
