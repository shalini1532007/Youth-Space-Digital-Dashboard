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
| **Phone-Sized Usability (`375x812`)** | Verified in headless Chrome at `375x812`: `scrollWidth=375 <= innerWidth=375` (zero horizontal overflow), `imgs=0` (no large images), `bodyFont=16px`, and form/channel tap targets `>= 40px` (`44px+` on submit, type selector, and anonymous toggle). |
| **Validation Retains Entered Text** | Missing or too-short required fields display inline errors (`"Please fix the highlighted fields below. Your entered text has been kept."`) while retaining every entered field in both `SubmissionChannelClient.tsx` and `docs/qr-entry-demo.html` (verified in headless Chrome and `src/tests/task2-qr-channel.test.ts`). |
| **Clear Confirmation** | Every submission type—including voting via `VoteButton`—renders a visible confirmation banner detailing the submitted entry type, title, and anonymous status. |
| **Stores No Real Young People's Data** | No email, phone, address, or full-name fields exist in `submissions` (`src/db/schema.ts`); privacy banner warns against sharing personal data; standalone HTML demo stores entries in memory only and clears on refresh. |

---

## Phone-Viewport (`375x812`) & Text-Retention Evidence

Verified against live production server (`http://127.0.0.1:3134/submit` & `/qr-entry-demo.html`) using headless Chrome at `375x812`:

- **Next.js `/submit` (`375x812`):** `docWidth: 375`, `winWidth: 375`, `imgs: 0`, `minTapHeight: 40`, `bodyFont: 16`, `hasTestBadge: true`
- **Required-Field Error Retaining Text:** Entering `"Cozy Reading Cushions"` in Title and `"Too short"` in Details triggered `"Please fix the highlighted fields below. Your entered text has been kept."` while preserving `Title = "Cozy Reading Cushions"` and `Details = "Too short"`.
- **Standalone `docs/qr-entry-demo.html` (`375x812`):** `docWidth: 375`, `winWidth: 375`, error banner `"Please fix the highlighted fields below. Your entered text has been preserved."`, `retainedTitle = "Courtyard Shade Canopy"`, `retainedDesc = "Short"`.

### Captured Phone Screenshots (`375x812`)

1. **QR Entry Page & Test QR Label (`375px` mobile view)**  
   ![Phone QR Entry Page](./docs/evidence/phone-qr-entry.png)

2. **Required-Field Validation Error Retaining Entered Text (`Title` and `Details` preserved)**  
   ![Phone Validation Retained Text](./docs/evidence/phone-validation-retained.png)

3. **Clear Anonymous Submission Confirmation**  
   ![Phone Confirmation](./docs/evidence/phone-confirmation.png)
