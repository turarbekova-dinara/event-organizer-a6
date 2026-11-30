// Fictional sample data only. No real students.
// Deep-frozen so no module can change the original fixture by accident (finding F2).
(function (root) {
  function deepFreeze(obj) {
    Object.values(obj).forEach((v) => { if (v && typeof v === 'object') deepFreeze(v); });
    return Object.freeze(obj);
  }
  const EVENTS = deepFreeze([
    { id: 'EV-101', title: 'Intro to Git Workshop', capacity: 3, status: 'open', registered: ['24B000001'] },
    { id: 'EV-102', title: 'Hackathon Kickoff', capacity: 5, status: 'open', registered: ['24B000001', '24B000002', '24B000003', '24B000004'] },
    { id: 'EV-103', title: 'UX Design Meetup', capacity: 2, status: 'open', registered: ['24B000005', '24B000006'] },
    { id: 'EV-104', title: 'Career Fair Prep', capacity: 10, status: 'closed', registered: [] },
  ]);
  const api = { EVENTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.EventData = api;
})(this);
