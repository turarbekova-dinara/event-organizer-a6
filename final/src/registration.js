// Core logic (pure): never mutates its input, never touches the DOM.
// register(events, rawInput) -> { ok, code, message, events }
//   `events` is the NEW state (unchanged copy of the old state on rejection).
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const validation = isNode ? require('./validation.js') : root.EventValidation;

  const seatsLeft = (event) => event.capacity - event.registered.length; // F7: single place

  function reject(events, code, message) {
    return { ok: false, code, message, events };
  }

  function register(events, rawInput) {
    const { value, errors } = validation.validate(rawInput, events);
    if (errors.length > 0) return reject(events, 'VALIDATION_ERROR', errors.join(' '));

    const event = events.find((e) => e.id === value.eventId);
    if (event.status !== 'open') {
      return reject(events, 'EVENT_CLOSED', 'Registration for ' + event.title + ' is closed.');
    }
    if (event.registered.includes(value.studentId)) {
      return reject(events, 'DUPLICATE', value.studentId + ' is already registered for ' + event.title + '.');
    }
    if (seatsLeft(event) <= 0) {
      return reject(events, 'EVENT_FULL', event.title + ' is full.');
    }

    // F2: build a new state instead of push()-ing into the caller's array.
    const updated = { ...event, registered: [...event.registered, value.studentId] };
    const nextEvents = events.map((e) => (e.id === event.id ? updated : e));
    return {
      ok: true,
      code: 'REGISTERED',
      message: value.fullName + ' is registered for ' + event.title + '. Seats left: ' + seatsLeft(updated) + '.',
      events: nextEvents,
    };
  }

  const api = { register, seatsLeft };
  if (isNode) module.exports = api;
  else root.EventRegistration = api;
})(this);
