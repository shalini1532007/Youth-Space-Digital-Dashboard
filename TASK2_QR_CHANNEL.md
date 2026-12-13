# Task 2: QR-Entry Page & Idea/Feedback Submission Flow

## Accessible Demonstrations & Implementation Files

1. **Full Next.js + PostgreSQL QR-Entry Page (`/submit`):**
   - Entry Page: `src/app/submit/page.tsx`
   - Interactive Mobile Form & Channel Selector: `src/components/SubmissionChannelClient.tsx`
   - Scannable Test-Labeled QR Generator: `src/components/QrCodeCard.tsx`
   - Privacy-Preserving Vote Button: `src/components/VoteButton.tsx`
   - Server API & Zod Validation: `src/app/api/submissions/route.ts`, `src/app/api/votes/route.ts`, `src/lib/validation.ts`
   - Automated Task 2 Verification Suite: `src/tests/task2-qr-channel.test.ts`

2. **Standalone Plain HTML + JavaScript Mobile Demo (Zero-Server):**
   - `docs/qr-entry-demo.html` (also served at `/qr-entry-demo.html` from `public/qr-entry-demo.html`)
   - Phone-sized (`max-width: 460px`), tap-friendly controls (`46px+`), lightweight inline SVG QR graphic (no large images), explicitly labeled **`TEST QR ADDRESS · DEMO`**, required-field validation that preserves entered text on error, anonymous submission mode, clear confirmation for all 4 entry types (including voting), and an in-memory-only receipt log.

---

## Verified Requirements Matrix

| Requirement | Implementation & Verification |
| --- | --- |
| **Test QR Labeling** | `QrCodeCard.tsx` and `docs/qr-entry-demo.html` automatically label non-production URLs as **`TEST / LOCAL DEMO QR LINK`** / **`TEST QR ADDRESS · DEMO`**. |
| **Each Entry Type Supported** | Accepts **1. Share an Idea**, **2. Suggest an Activity**, **3. Give Feedback**, and **4. Vote on a Proposed Change** (plus **Propose a Space Change**), verified by `src/tests/task2-qr-channel.test.ts`. |
| **Anonymous Submissions** | Anonymous checkbox is ON by default (`isAnonymous: true`). Both `publicSubmissionSchema` (`src/lib/validation.ts`) and `docs/qr-entry-demo.html` strip `nickname` to `null` when anonymous. |
| **Text-Preserving Validation** | Missing or too-short required fields display inline errors while keeping every entered field intact (`SubmissionChannelClient.tsx` & `docs/qr-entry-demo.html`). |
| **Clear Confirmation** | Every submission type—including voting via `VoteButton`—renders a visible confirmation banner detailing the submitted entry type, title, and anonymous status. |
| **Stores No Real Young People's Data** | No email, phone, address, or full-name fields exist in `submissions` (`src/db/schema.ts`); privacy banner warns against sharing personal data; standalone HTML demo stores entries in memory only and clears on refresh. |
