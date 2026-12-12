# Testing Checklist & Known Privacy Trade-Offs

## Automated & Manual Verification Checklist

### Task 1 & 2: Idea & Feedback Channel, QR Entry, Moderation & Voting
- [x] QR entry page (`/submit`) renders scannable QR code pointing to `/submit`
- [x] All submission types work without login: Share an Idea, Suggest an Activity, Give Feedback, Vote on a Proposed Change, Propose a Space Change
- [x] Anonymous submissions strip/omit nickname (`nickname = null`)
- [x] Required field validation & character limits preserve input on error
- [x] Staff Moderation Queue (`/admin`) stays private (403 for public & youth leaders)
- [x] Pending and rejected submissions never appear on `/ideas`, `/feedback`, `/vote`, `/tracker`, or `/noticeboard`
- [x] Privacy-preserving voting prevents duplicate votes via HTTP-only token + SHA-256 hash + DB unique index

### Task 3: Idea-to-Action Tracker, Rota, Schedule, Events & Clubs
- [x] Ideas progress through `Suggested`, `Under Discussion`, `Approved`, `In Progress`, `Done`
- [x] Youth Leaders and Staff can update stages and append progress comments
- [x] Shared-Responsibility Rota displays group/role labels only (no individual scoring/ranking)
- [x] Activities, Events Calendar, Clubs & Peer Learning display connected live records

### Task 4: Leadership, Noticeboard, Admin Console & Space Proposals
- [x] Meetings and Decisions (`/meetings`) restricted to Youth Leaders & Staff
- [x] Youth Space Charter (`/charter`) editable by Youth Leaders & Staff with immutable revision history
- [x] Digital Noticeboard (`/noticeboard`) shows approved items only + live summary counts
- [x] Space-Change Proposals (`/proposals`) show side-by-side Before/After comparison and require Staff approval before public publishing
- [x] Staff Admin Console provides full CRUD for activities, events, clubs, rota, meetings, announcements, space proposals, centre info, and invite-based user roles

## Documented Limitations & Privacy Trade-Offs
1. **Repeat-Vote Prevention on Shared Devices:** Because young people do not log in to vote and we intentionally do not collect phone numbers, emails, or device fingerprints, duplicate-vote prevention relies on an opaque HTTP-only cookie (`ysd_voter`) hashed with `VOTE_SALT`. Clearing browser cookies or switching browsers/devices allows casting another vote.
2. **Submission-Level Age Breakdown:** Because anonymous submissions intentionally do not collect age or personal attributes, live form-based participation-by-age-group is marked unavailable by design; age-group cohorts are recorded only as non-identifying aggregate headcounts by staff.
3. **Password Reset Delivery:** Without an external SMTP provider configured in `.env.local`, password reset generates a secure single-use database token and shows a local dev token preview only when `NODE_ENV !== 'production'`. In production, connect an email transport or have a Staff Admin assist with account recovery.
