// UI: reads the form, calls the core logic, renders the result.
(function () {
  const events = window.EventData.EVENTS;

  function renderEvents() {
    const select = document.getElementById('event');
    const list = document.getElementById('events');
    select.innerHTML = '<option value="">-- choose --</option>';
    list.innerHTML = '';
    events.forEach((e) => {
      select.innerHTML += '<option value="' + e.id + '">' + e.title + '</option>';
      list.innerHTML += '<li>' + e.title + ' — ' + (e.capacity - e.registered.length) + ' seats left (' + e.status + ')</li>';
    });
  }

  document.getElementById('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = {
      studentId: document.getElementById('studentId').value,
      fullName: document.getElementById('fullName').value,
      eventId: document.getElementById('event').value,
    };
    const result = window.EventRegistration.register(events, input);
    const box = document.getElementById('result');
    box.className = result.ok ? 'ok' : 'err';
    box.innerHTML = '<b>' + result.code + '</b>: ' + result.message;
    renderEvents();
  });

  renderEvents();
})();
