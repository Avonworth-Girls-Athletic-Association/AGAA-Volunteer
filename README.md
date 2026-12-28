# AGAA Softball Volunteer Sign-Up Demo

A clickable, front-end-only prototype for AGAA Softball volunteer scheduling. It demonstrates public sign-up, family matching, credit tracking, reminders, schedule imports, reschedules, and board administration before a production hosting solution is selected.

> **Demo only:** data is stored in the browser with `localStorage`. Each browser has its own copy, and no data is sent to a server.

## Features

- Browse home games by division, team, or field
- Sign up for concession stand or field prep/close slots
- Use a demo "today" date to preview closing rules and past games
- Look up existing sign-ups by email
- Match unmatched sign-up emails to families
- Track completed slots and no-shows as volunteer credits
- Review a preliminary or final invoice log and export it to CSV
- Preview reminder behavior and field-specific volunteer guides
- Manage fields, guides, settings, imports, and schedule changes as a board admin
- Import registration and schedule CSV data
- Detect moved, cancelled, or removed games while preserving existing sign-ups

## Quick Start

No install or build step is required.

1. Open `index.html` in Chrome, Edge, or Safari.
2. Use the navigation to browse the schedule, guides, and existing sign-ups.
3. Choose **Board Admin → Use demo admin** to access board screens.
4. Use the yellow **Demo Mode** bar to change "today" and preview time-sensitive behavior.
5. Choose **Reset demo data** to restore the sample state.

If your browser blocks the files when opened directly, run a local server from this folder:

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765>.

## Project Structure

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, navigation, demo controls, and script/style references |
| `app.js` | Sample data, routes, UI rendering, sign-up logic, imports, admin tools, and `localStorage` persistence |
| `styles.css` | Layout, components, responsive styles, and AGAA brand colors |
| `assets/agaa-logo.png` | AGAA Softball logo |
| `HANDOFF.md` | Detailed product decisions, hosting options, and board handoff notes |

## Demo Workflow

### Public volunteer sign-up

1. Open **Schedule & Sign-Up**.
2. Filter by division, team, or field.
3. Select an open slot.
4. Enter a name and email.
5. Submit the sign-up.

The demo closes sign-ups at the configured cutoff. It also prevents sign-ups for games that have already occurred.

### My sign-ups

Enter an email to view and cancel sign-ups associated with that address. The demo includes sample emails that can be selected from the page.

### Board admin

The demo admin login skips the production email-link flow. From the admin area, the board can:

- Review and approve completed slots or no-shows
- Link unmatched emails to existing families
- Review the invoice log and export CSV
- Edit fields and volunteer guides
- Update settings
- Import registration and schedule data
- Review schedule changes and reschedules

## Data and Privacy

The demo stores only the data needed to demonstrate volunteer tracking:

- Parent name
- Parent email
- Family last name
- Team
- Sign-up and credit records

It does not collect player names, birthdates, phone numbers, addresses, payment information, or passwords.

Because the demo uses browser storage, clearing site data or using another browser/device starts with a separate copy. Do not enter real or sensitive information in the demo.

## Customization

- Edit sample teams, fields, guides, games, and settings in `app.js`.
- Edit colors and layout in `styles.css`.
- Edit the page shell and asset references in `index.html`.
- Replace `assets/agaa-logo.png` with the approved logo.
- After changing `app.js` or `styles.css`, increase the `?v=` cache-busting value in `index.html`.

The brand colors are defined in the `:root` block of `styles.css`:

```css
--brand: #be1e2d;
--accent: #d4de4a;
```

## Production Notes

This repository is a prototype, not a production application. A production version would need:

- Server-side storage and authentication
- One-time email sign-in for allow-listed board admins
- Scheduled reminder delivery
- Secure schedule and registration imports
- Access controls and privacy safeguards
- A hosted domain and backups

The detailed hosting recommendations and open board decisions are documented in [HANDOFF.md](HANDOFF.md).

## Browser Support

The demo uses standard HTML, CSS, and JavaScript and is intended for current versions of Chrome, Edge, and Safari.
