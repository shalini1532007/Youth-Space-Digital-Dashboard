# Task 2: QR-Entry Page & Idea/Feedback Submission Flow

## Accessible Demonstrations & Implementation Files

1. **Full Next.js + PostgreSQL QR-Entry Page (`/submit`):**
   - Page: `src/app/submit/page.tsx`
   - Interactive Mobile Form & Channel Selector: `src/components/SubmissionChannelClient.tsx`
   - Scannable Test-Labeled QR Generator: `src/components/QrCodeCard.tsx`
   - Server API & Zod Validation: `src/app/api/submissions/route.ts`, `src/lib/validation.ts`
   - Moderation Queue (Private Staff-Only): `src/app/admin/page.tsx`, `src/app/api/submissions/[id]/moderate/route.ts`
   - Privacy-Preserving Public Voting: `src/app/vote/page.tsx`, `src/app/api/votes/route.ts`

2. **Standalone Plain HTML + JavaScript Mobile Demo (Zero-Server):**
   - `docs/qr-entry-demo.html` (also served at `/qr-entry-demo.html` from `public/qr-entry-demo.html`)
   - Designed for a smartphone viewport (`max-width: 460px`), tap-friendly controls (`46px+`), lightweight inline SVG QR graphic (no large images), clearly labeled **`TEST QR ADDRESS · DEMO`**, required-field validation that preserves entered text on error, anonymous submission mode, and clear confirmation output.

---

## Submission Flow Implemented

```
QR Code (Test-labeled) → Entry Page (/submit or qr-entry-demo.html)
  → Select Submission Type:
      1. Share an Idea
      2. Suggest an Activity
      3. Give Feedback
      4. Vote on a Proposed Change (+ Propose a Space Change)
  → Privacy Notice ("Do not enter real young people's personal data")
  → Anonymous Toggle (default ON) or Optional Nickname
  → Required Field Validation (preserves entered text on error)
  → Clear Confirmation Screen (saved to moderation queue; never published until staff approve)
```
