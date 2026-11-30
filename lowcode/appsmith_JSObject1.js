export default {
	// Same fictional data and rules as the code-based version (contract v1.1).
	events: [
		{ id: 'EV-101', title: 'Intro to Git Workshop', capacity: 3, status: 'open', registered: ['24B000001'] },
		{ id: 'EV-102', title: 'Hackathon Kickoff', capacity: 5, status: 'open', registered: ['24B000001', '24B000002', '24B000003', '24B000004'] },
		{ id: 'EV-103', title: 'UX Design Meetup', capacity: 2, status: 'open', registered: ['24B000005', '24B000006'] },
		{ id: 'EV-104', title: 'Career Fair Prep', capacity: 10, status: 'closed', registered: [] },
	],
	lastResult: { code: '', message: '' },

	seatsLeft (e) { return e.capacity - e.registered.length; },

	register () {
		const id = String(Input_StudentId.text || '').trim().toUpperCase();
		const name = String(Input_FullName.text || '').trim().replace(/\s+/g, ' ');
		const eventId = Select_Event.selectedOptionValue || '';
		const errors = [];
		if (!/^\d{2}[A-Z]\d{6}$/.test(id)) errors.push('Student ID must look like 24B032071.');
		if (name.length < 2 || name.length > 50) errors.push('Full name must be 2–50 characters.');
		else if (!/^[\p{L}][\p{L} '\-]*[\p{L}]$/u.test(name)) errors.push('Full name may contain only letters, spaces, hyphens and apostrophes.');
		const ev = this.events.find(e => e.id === eventId);
		if (!eventId) errors.push('Please choose an event.');
		else if (!ev) errors.push('Selected event does not exist.');

		let result;
		if (errors.length) result = { code: 'VALIDATION_ERROR', message: errors.join(' ') };
		else if (ev.status !== 'open') result = { code: 'EVENT_CLOSED', message: 'Registration for ' + ev.title + ' is closed.' };
		else if (ev.registered.includes(id)) result = { code: 'DUPLICATE', message: id + ' is already registered for ' + ev.title + '.' };
		else if (this.seatsLeft(ev) <= 0) result = { code: 'EVENT_FULL', message: ev.title + ' is full.' };
		else {
			const updated = { ...ev, registered: [...ev.registered, id] };
			this.events = this.events.map(e => e.id === ev.id ? updated : e);
			result = { code: 'REGISTERED', message: name + ' is registered for ' + ev.title + '. Seats left: ' + this.seatsLeft(updated) + '.' };
		}
		this.lastResult = result;
		return result;
	},

	tableRows () {
		return this.events.map(e => ({ Event: e.title, ID: e.id, 'Seats left': this.seatsLeft(e) + ' / ' + e.capacity, Status: e.status }));
	},
	selectOptions () {
		return this.events.map(e => ({ label: e.title, value: e.id }));
	}
}
