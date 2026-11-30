// Common test suite T1–T10 (same cases are run manually in the low-code app)
// plus code-only checks C1–C3. Run: node --test tests/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { register } = require('../src/registration.js');
const { EVENTS } = require('../src/data.js');

// Fresh, deep-copied fixture for every test so tests never affect each other.
const fresh = () => JSON.parse(JSON.stringify(EVENTS));
const seatsLeft = (events, id) => {
  const e = events.find((x) => x.id === id);
  return e.capacity - e.registered.length;
};
// Contract: register() returns { ok, code, message, events } where `events` is the NEW state.
const stateAfter = (result) => result.events;

test('T1 normal: valid student registers for an open event with free seats', () => {
  const events = fresh();
  const r = register(events, { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(r.ok, true);
  assert.equal(r.code, 'REGISTERED');
  assert.ok(stateAfter(r), 'new state must be returned');
  assert.equal(seatsLeft(stateAfter(r), 'EV-101'), 1);
});

test('T2 boundary: the last free seat can be taken (5/5 afterwards)', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-102' });
  assert.equal(r.code, 'REGISTERED');
  assert.equal(seatsLeft(stateAfter(r), 'EV-102'), 0);
});

test('T3 full event is rejected and the seat count does not change', () => {
  const events = fresh();
  const r = register(events, { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-103' });
  assert.equal(r.ok, false);
  assert.equal(r.code, 'EVENT_FULL');
  assert.equal(seatsLeft(events, 'EV-103'), 0);
});

test('T4 repeated operation: the same request twice registers only once', () => {
  const first = register(fresh(), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(first.code, 'REGISTERED');
  const second = register(stateAfter(first), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(second.code, 'DUPLICATE');
  assert.equal(seatsLeft(stateAfter(second) || stateAfter(first), 'EV-101'), 1);
});

test('T5 closed event is rejected', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-104' });
  assert.equal(r.code, 'EVENT_CLOSED');
});

test('T6 invalid student ID format gives a validation error', () => {
  const r = register(fresh(), { studentId: '24B03', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(r.code, 'VALIDATION_ERROR');
  assert.match(r.message, /Student ID/);
});

test('T7 whitespace-only name gives a validation error', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: '   ', eventId: 'EV-101' });
  assert.equal(r.code, 'VALIDATION_ERROR');
  assert.match(r.message, /name/i);
});

test('T8 name length boundary: 50 characters accepted, 51 rejected', () => {
  const ok = register(fresh(), { studentId: '24B032071', fullName: 'A'.repeat(50), eventId: 'EV-101' });
  assert.equal(ok.code, 'REGISTERED');
  const bad = register(fresh(), { studentId: '24B032071', fullName: 'A'.repeat(51), eventId: 'EV-101' });
  assert.equal(bad.code, 'VALIDATION_ERROR');
});

test('T9 HTML/script in the name is rejected (no markup accepted)', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: '<img src=x onerror=alert(1)>', eventId: 'EV-101' });
  assert.equal(r.code, 'VALIDATION_ERROR');
});

test('T10 unknown event ID gives a validation error instead of a crash', () => {
  let r;
  assert.doesNotThrow(() => {
    r = register(fresh(), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-999' });
  });
  assert.equal(r.code, 'VALIDATION_ERROR');
});

// ---- Code-only checks (not possible to automate in the low-code tool) ----

test('C1 the input fixture is never mutated (immutability)', () => {
  const events = fresh();
  const before = JSON.stringify(events);
  register(events, { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(JSON.stringify(events), before);
});

test('C2 student IDs are case-insensitive: 24b000001 is a duplicate of 24B000001', () => {
  const r = register(fresh(), { studentId: '24b000001', fullName: 'Test Student', eventId: 'EV-101' });
  assert.equal(r.code, 'DUPLICATE');
});

test('C3 surrounding spaces are trimmed before validation and storage', () => {
  const r = register(fresh(), { studentId: ' 24B032071 ', fullName: '  Aru Sarsen ', eventId: 'EV-101' });
  assert.equal(r.code, 'REGISTERED');
  assert.ok(stateAfter(r).find((e) => e.id === 'EV-101').registered.includes('24B032071'));
});

// ---- Regression tests added after the agentic review ----

test('R1 (F3) a rejected/accepted message never contains markup characters', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: '<b>x</b>', eventId: 'EV-101' });
  assert.equal(r.code, 'VALIDATION_ERROR');
  assert.ok(!/[<>]/.test(r.message));
});

test('R2 (F1) missing event selection gives a clear message', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: '' });
  assert.equal(r.code, 'VALIDATION_ERROR');
  assert.match(r.message, /choose an event/);
});

test('R3 (F2) frozen fixture: registering directly against EVENTS does not throw or change it', () => {
  const before = JSON.stringify(EVENTS);
  const r = register(EVENTS, { studentId: '24B032071', fullName: 'Aru Sarsen', eventId: 'EV-101' });
  assert.equal(r.code, 'REGISTERED');
  assert.equal(JSON.stringify(EVENTS), before);
});

test('R4 Kazakh/Cyrillic names with hyphen and apostrophe are accepted', () => {
  const r = register(fresh(), { studentId: '24B032071', fullName: "Әйгерім Нұрлан-қызы O'Neil", eventId: 'EV-101' });
  assert.equal(r.code, 'REGISTERED');
});
