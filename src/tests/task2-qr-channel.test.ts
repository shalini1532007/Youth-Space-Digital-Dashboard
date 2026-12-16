import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createInMemoryTestDb } from '@/db';
import { seedInitialData } from '@/db/seed-data';
import { submissions, votes } from '@/db/schema';
import { computeVoterHash } from '@/lib/auth';
import { getPublicApprovedSubmissions } from '@/lib/data';
import { publicSubmissionSchema } from '@/lib/validation';

describe('Task 2: QR-Entry Page & Idea/Feedback Submission Channel', () => {
  it('accepts all three form entry types (idea, activity_suggestion, feedback) without login or real personal data', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);

      const entryPayloads = [
        {
          submissionType: 'idea' as const,
          title: 'Quiet Reading Beanbags',
          description: 'Place two washable beanbags near the window shelf.',
          category: 'Space & Comfort' as const,
          isAnonymous: true,
          nickname: 'ShouldBeStripped',
        },
        {
          submissionType: 'activity_suggestion' as const,
          title: 'Saturday Origami Peer Circle',
          description: 'Weekly paper-folding session led by youth volunteers.',
          category: 'Activities & Clubs' as const,
          isAnonymous: false,
          nickname: 'PaperCrane',
        },
        {
          submissionType: 'feedback' as const,
          title: 'More Lighting Near Art Desk',
          description: 'The side table gets dim after 5 PM during drawing club.',
          category: 'General' as const,
          isAnonymous: true,
          nickname: '',
        },
      ];

      for (const payload of entryPayloads) {
        const validated = publicSubmissionSchema.parse(payload);
        // Ensure anonymous submissions store zero identifying nickname
        if (payload.isAnonymous) {
          expect(validated.nickname).toBeNull();
        } else {
          expect(validated.nickname).toBe('PaperCrane');
        }

        const [inserted] = await db
          .insert(submissions)
          .values({
            ...validated,
            moderationStatus: 'pending',
            trackerStage: 'suggested',
            responsibleLabel: 'Pending Staff Review',
            votingEnabled: false,
          })
          .returning();

        expect(inserted.id).toBeGreaterThan(0);
        expect(inserted.moderationStatus).toBe('pending');
      }

      // Confirm schema has no PII columns (no email, phone, address, fullName)
      expect('email' in submissions).toBe(false);
      expect('phone' in submissions).toBe(false);
      expect('address' in submissions).toBe(false);
    } finally {
      await client.close();
    }
  });

  it('validates required fields and returns helpful errors without mutating caller input', () => {
    const callerEnteredText = {
      submissionType: 'idea',
      title: 'Hi', // too short (< 4)
      description: 'Short', // too short (< 10)
      category: 'Space & Comfort',
      isAnonymous: true,
      nickname: '',
    };

    const result = publicSubmissionSchema.safeParse(callerEnteredText);
    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages.some((m) => m.includes('at least 4 characters'))).toBe(true);
      expect(messages.some((m) => m.includes('at least 10 characters'))).toBe(true);
    }
    // Caller-entered values remain intact for preserving in the form UI
    expect(callerEnteredText.title).toBe('Hi');
    expect(callerEnteredText.description).toBe('Short');
  });

  it('supports entry type 4 (voting on approved proposed changes) anonymously with duplicate prevention', async () => {
    const { db, client } = await createInMemoryTestDb();
    try {
      await seedInitialData(db);
      const approved = await getPublicApprovedSubmissions(null, db);
      const votable = approved.find((s) => s.votingEnabled);
      expect(votable).toBeDefined();

      const anonVoterHash = computeVoterHash('qr-demo-anon-voter-token-01');
      await db.insert(votes).values({
        targetType: 'submission',
        targetId: votable!.id,
        voterHash: anonVoterHash,
      });

      const updated = await getPublicApprovedSubmissions(anonVoterHash, db);
      const row = updated.find((s) => s.id === votable!.id)!;
      expect(row.voteCount).toBe(1);
      expect(row.hasVoted).toBe(true);

      // Verify pending submissions cannot appear in public voting list
      const [pendingRow] = await db
        .insert(submissions)
        .values({
          submissionType: 'idea',
          title: 'Unapproved Test Entry',
          description: 'Must stay hidden from public voting until approved.',
          category: 'General',
          isAnonymous: true,
          nickname: null,
          moderationStatus: 'pending',
          votingEnabled: false,
        })
        .returning();

      const publicRows = await getPublicApprovedSubmissions(anonVoterHash, db);
      expect(publicRows.some((r) => r.id === pendingRow.id)).toBe(false);
      const dbRow = await db
        .select()
        .from(submissions)
        .where(eq(submissions.id, pendingRow.id));
      expect(dbRow[0].moderationStatus).toBe('pending');
    } finally {
      await client.close();
    }
  });

  it('proves phone-sized usability and required-field text retention in standalone QR demo HTML/JS', () => {
    const htmlPath = path.join(process.cwd(), 'docs', 'qr-entry-demo.html');
    const html = fs.readFileSync(htmlPath, 'utf8');

    // Phone-sized layout & tap target guarantees without large raster images
    expect(html).toContain('name="viewport" content="width=device-width, initial-scale=1"');
    expect(html).toContain('max-width: 460px');
    expect(html).toContain('min-height: 46px');
    expect(html).toContain('min-height: 54px');
    expect(html).not.toMatch(/<img\b/i);

    // Extract inline script and simulate failed required-field submission in minimal DOM
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    expect(scriptMatch).not.toBeNull();

    const makeEl = (id: string, initialValue = '') => {
      const classes = new Set<string>(['hidden']);
      const listeners: Record<string, Array<(e: any) => void>> = {};
      return {
        id,
        value: initialValue,
        checked: true,
        disabled: false,
        textContent: '',
        innerHTML: '',
        style: {} as Record<string, string>,
        classList: {
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
          contains: (c: string) => classes.has(c),
        },
        addEventListener: (evt: string, fn: (e: any) => void) => {
          if (!listeners[evt]) listeners[evt] = [];
          listeners[evt].push(fn);
        },
        dispatch: (evt: string, arg: any = {}) => {
          (listeners[evt] || []).forEach((fn) => fn(arg));
        },
        getAttribute: () => 'idea',
        querySelector: () => ({ textContent: '0' }),
        appendChild: () => {},
        reset: () => {},
      };
    };

    const elements: Record<string, any> = {
      'form-card': makeEl('form-card'),
      'vote-card': makeEl('vote-card'),
      'form-heading': makeEl('form-heading'),
      'channel-form': makeEl('channel-form'),
      'entry-title': makeEl('entry-title', 'Courtyard Cushions'),
      'entry-category': makeEl('entry-category', ''), // missing required category
      'entry-desc': makeEl('entry-desc', 'Short'), // too short (< 10 chars)
      'entry-anon': makeEl('entry-anon'),
      'nick-wrap': makeEl('nick-wrap'),
      'entry-nick': makeEl('entry-nick', ''),
      'form-error': makeEl('form-error'),
      'err-title': makeEl('err-title'),
      'err-category': makeEl('err-category'),
      'err-desc': makeEl('err-desc'),
      'confirm-box': makeEl('confirm-box'),
      'confirm-details': makeEl('confirm-details'),
      'demo-log': makeEl('demo-log'),
    };

    const mockDocument = {
      getElementById: (id: string) => elements[id],
      querySelectorAll: () => [],
      createElement: () => makeEl('dyn'),
    };

    vm.runInNewContext(scriptMatch![1], { document: mockDocument, Number, String });

    // Trigger submit with invalid/incomplete fields
    let prevented = false;
    elements['channel-form'].dispatch('submit', {
      preventDefault: () => {
        prevented = true;
      },
    });

    expect(prevented).toBe(true);
    // Helpful errors shown
    expect(elements['form-error'].classList.contains('hidden')).toBe(false);
    expect(elements['form-error'].textContent).toContain('preserved');
    expect(elements['err-category'].classList.contains('hidden')).toBe(false);
    expect(elements['err-desc'].classList.contains('hidden')).toBe(false);
    // Entered text RETAINED without clearing
    expect(elements['entry-title'].value).toBe('Courtyard Cushions');
    expect(elements['entry-desc'].value).toBe('Short');
  });
});
