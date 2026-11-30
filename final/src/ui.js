// UI layer: reads the form, calls the core, renders output.
// F3: every value is rendered with textContent / DOM nodes — no HTML-string sinks.
(function () {
  const { register, seatsLeft } = window.EventRegistration;
  let state = window.EventData.EVENTS; // replaced (not mutated) after each success

  const el = (id) => document.getElementById(id);

  function renderEvents() {
    const select = el('event');
    const chosen = select.value;
    select.replaceChildren(new Option('-- choose an event --', ''));
    const list = el('events');
    list.replaceChildren();
    state.forEach((e) => {
      select.add(new Option(e.title, e.id));
      const li = document.createElement('li');
      li.textContent = e.title + ' — ' + seatsLeft(e) + ' / ' + e.capacity + ' seats left (' + e.status + ')';
      list.appendChild(li);
    });
    select.value = chosen;
  }

  function renderResult(result) {
    const box = el('result');
    box.className = result.ok ? 'ok' : 'err';
    const code = document.createElement('b');
    code.textContent = result.code;
    box.replaceChildren(code, document.createTextNode(': ' + result.message));
  }

  el('form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const result = register(state, {
      studentId: el('studentId').value,
      fullName: el('fullName').value,
      eventId: el('event').value,
    });
    state = result.events;
    renderResult(result);
    renderEvents();
  });

  renderEvents();
})();
