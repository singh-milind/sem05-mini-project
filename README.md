# sem05-mini-project

## Deploying on Vercel

Deploy this repository as a static site from the repository root:

- Set Vercel's **Root Directory** to `.` (the repository root), not `home-page`.
- Use the **Other** framework preset and leave build and output directory overrides empty.
- `vercel.json` redirects `/` to `/home-page/`.

The event page is available at `/event-page/`, and booking is at
`/booking-page/TicketBooking.html`. Keep all three page folders in the same Vercel
project so their relative navigation and shared assets remain available.