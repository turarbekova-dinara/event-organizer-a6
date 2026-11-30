# Student Event Organizer — Event Registration (Assignment #06, code-based)

Small browser app: a student enters a student ID and full name, chooses a club event and registers.
**Fictional data only** — no login, backend, database, payments or real student records.

## Run
- Open `index.html` in any modern browser (no build step, no server, no dependencies).

## Test
Requires Node.js 18+ (built-in test runner, no packages):
```
npm test          # node --test tests/registration.test.js  -> 17 tests
npm run sast      # source check for dangerous HTML/eval sinks
npm audit         # dependency review (project has 0 dependencies)
```

## Structure (validation / core logic / output are separated)
| File | Layer | Responsibility |
|---|---|---|
| `src/data.js` | Data | 4 fictional events, deep-frozen |
| `src/validation.js` | Input validation | normalise (trim, upper-case ID) + validate ID, name, event |
| `src/registration.js` | Core logic (pure) | `register(events, input)` → `{ ok, code, message, events }`, never mutates input |
| `src/ui.js` | Output / UI | reads form, calls core, renders with `textContent` only |
| `tests/registration.test.js` | Tests | common cases T1–T10, code-only C1–C3, regressions R1–R4 |

## Result codes
`REGISTERED`, `EVENT_FULL`, `DUPLICATE`, `EVENT_CLOSED`, `VALIDATION_ERROR`.
