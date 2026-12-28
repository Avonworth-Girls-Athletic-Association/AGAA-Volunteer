# AGAA Softball Volunteer Sign-Up: Demo & Handoff

This is a **clickable demo**. It is front-end only, and all data is stored in the browser (localStorage), so each person who opens it sees their own copy. It shows every screen and rule so the board can agree on how it should work before anything is hosted.

## Quick start (no install)
1. Unzip the folder.
2. Double-click `index.html`. It opens in Chrome, Safari or Edge.
3. Click **Board Admin → Use demo admin** to see the board screens.
4. Use the yellow **Demo Mode** bar to change "today" and see sign-ups close, reminders send, and the invoice log become final. **Reset demo data** starts over.

To edit it, open `app.js` (all screens and logic), `styles.css` (look and colors) or `index.html` (header) in any text editor, then refresh the browser.

If your browser blocks a file opened this way, run a tiny local server from inside the folder instead:
```
python3 -m http.server 8765
# then open http://localhost:8765
```

## What it does
| Area | Behavior |
|---|---|
| Schedule | Every home game has 2 slots: **Concession Stand** and **Field Prep + Close**. Filter by division (6U–15U) or team. |
| Sign-up | Name and email only. No account, no password. Closes at first pitch, or at midnight before game day (a setting). No sign-ups after the fact. |
| Family matching | The email is checked against registration emails. If there is no match, the sign-up is **flagged**, and admins see suggested families with the same last name and link it with one click. The new email is then remembered for that family. |
| Credits | A board admin marks each played slot **Completed**, which gives 1 credit, or **No-show**. Required credits (default 2) and the deadline are settings. |
| Invoice log | Families under the required credits. It is a preview before the deadline and final after it. Exports to CSV. **No payments go through the site.** |
| Reminders | Emailed 24h and 4h before, to the person who signed up. The email includes that field's "What's involved" guide. |
| Guides | One concession guide and one field prep guide per field, editable by admins. **Don't put lock codes here; the page is public.** |
| Admins | An allow-list of board emails. In production they sign in with an emailed one-time link (no passwords). |
| Imports | SportsConnect registration CSV: only parent names, emails, family last name and team are kept, and the rest is discarded. Teams can be renamed in Feb/March. |
| Schedule import | Takes the **full league schedule**. Only games whose Field matches **Hellfrich, Ohio Twp or Emsworth** (or another name listed for that field under Fields & Guides, e.g. "Ohio Township Park") get volunteer slots. Every other game is treated as an away game and ignored. Our team can be listed as home or away. |
| Reschedules | Re-import after any change. Games are matched by SportsConnect Game ID if the export has one. Otherwise they're matched by team and date/time/field, then by team and opponent. A game that **moved** (date, time or field) or **disappeared** (cancelled or moved off our fields) is flagged on **Schedule Changes** if anyone had signed up. Sign-ups stay with the game. The board marks each volunteer "Still coming" or releases the slot so it reopens. Moved games show a "Rescheduled" note on the public schedule, and reminder emails use the new time automatically. Played games are never changed. Upcoming games are only marked removed for teams that appear in the file, so a one-team export won't wipe the rest. |

## Data kept (privacy)
Parent name, parent email, family last name, team, and sign-up records. It does **not** keep player names, birthdates, phone numbers, addresses or payment info.

## Recommended hosting (about $0/year)

### Option A: Google Apps Script + Google Sheet (recommended)
- **Database:** one Google Sheet with tabs Families, Games, Signups, Fields, Settings. The board can also read it directly.
- **Site:** an Apps Script web app serves this same HTML. Replace the `localStorage` calls in `app.js` with `google.script.run` calls.
- **Reminders:** a time-driven trigger every 15 min sends due emails with `MailApp`. Quota is 100 emails/day on a free Gmail account, or 1,500/day on Google Workspace, which is **free through Google for Nonprofits**. A season is roughly 160 sign-ups × 2 reminders, so 100/day is enough.
- **Admin sign-in:** email a signed one-time link to allow-listed addresses, or require Google sign-in and check the email against the list.
- **Linking:** add a "Volunteer Sign-Up" link or button on the SportsConnect site that points to the web-app URL.
- Cost: $0. Upkeep: a Google account the board owns (not a personal one).

### Option B: Cloudflare Pages + Workers + D1
Free tier, a custom subdomain (e.g. `volunteer.<league-domain>`), and email through a transactional provider's free tier. It's a cleaner app, but it takes more developer time to build and maintain.

## Schedule source: Sports Connect → GameChanger → this site
Sports Connect has no public API for outside tools. It does push each team's schedule one way into GameChanger, including the reschedules the board enters in Sports Connect. GameChanger gives every team a calendar subscription link (team gear icon → Schedule Sync → Sync Schedule to Your Calendar).

**Plan:** once spring schedules exist, collect the GameChanger calendar link for all 10 teams. The hosted site reads those links nightly, keeps only games on Hellfrich, Ohio Twp and Emsworth, and runs the same move/cancel matching described above. That reader still has to be built and tested against real links; the demo's calendar-link box is only a placeholder for now.
- Ideally one board account is staff on every GameChanger team, so the links don't break when a coach leaves.
- GameChanger notes that events set to "postponed/rescheduled" without a new date, and changed softball opponents, may not sync. For those rare cases, use the Sports Connect CSV upload on the Import screen as a backup.
- **Registration:** export the Sports Connect registration report as CSV in Feb/March and upload it on the Import screen. Re-upload any time; it merges by email.

## Branding
- The header uses the AGAA Softball logo (`assets/agaa-logo.png`) and the name "AGAA Softball".
- Colors are sampled from the logo (red `#be1e2d`, black, softball yellow `#d4de4a`) in the `:root` block of `styles.css`. Swap in official hex codes if the board has them.
- After changing `styles.css` or `app.js`, bump the `?v=` number in `index.html` so browsers load the new files.
- Replace the sample teams, fields and guide text with the real ones.

## Open questions for the board
1. Does credit go to whoever signs up, or should one slot need 2 people at busy fields?
2. Can any family take any team's slot, or only their own team's?
3. Cut-off: first pitch, or midnight before?
4. Can a family "buy out" credits up front? (That payment would be handled outside this site.)
