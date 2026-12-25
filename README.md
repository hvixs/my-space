# my space

*a little space for my everyday life*

A cozy, aesthetic personal life management web app built with HTML, CSS, and vanilla JavaScript. Hosted on GitHub Pages with optional **Firebase Authentication + Cloud Firestore** real-time cross-device sync (free Spark plan, zero build step).

See [`FIREBASE_SETUP.md`](./FIREBASE_SETUP.md) for connecting your own Firebase project and applying [`firestore.rules`](./firestore.rules).

## Features

- **Home Dashboard** — today's schedule, tasks for today, finance snapshot, editable monthly goal with progress slider, and quick notes.
- **Calendar** — Month / Week / Day views (Monday start, `Europe/Kyiv` timezone), full CRUD for events, pastel category colors, task deadlines, and overflow day detail modal.
- **Finance** — income/expense tracking (UAH `₴` default), custom categories, monthly & per-category budgets with color-shifting progress bars, dynamic SVG donut & bar charts, filters, search, and sorting.
- **Tasks** — All / Today / Upcoming / Completed views plus a Kanban board (`To do` / `In progress` / `Done`) with drag-and-drop.
- **Notes** — pastel note cards, pinning, search, category filters, and interactive checklists.
- **Settings & Backup** — customize name, currency (`UAH`, `USD`, `EUR`), date format, export/import JSON backup, and clear/restore sample data.
- **Quick Add & Global Search** — floating `+ Quick add` menu and `Ctrl+K` search across everything.
