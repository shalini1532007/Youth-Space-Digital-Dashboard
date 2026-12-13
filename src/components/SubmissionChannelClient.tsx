'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Lightbulb,
  MessageSquareHeart,
  ShieldAlert,
  Sparkles,
  Vote,
  Wrench,
} from 'lucide-react';
import {
  PROTOTYPE_SKETCHES,
  SPACE_AREAS,
  SUBMISSION_CATEGORIES,
} from '@/lib/constants';
import { VoteButton } from './VoteButton';
import { SimulatedBadge, StageBadge } from './SimulatedBadge';
import { PrototypeSketchPreview } from './PrototypeSketchPreview';

type ChannelMode =
  | 'idea'
  | 'activity_suggestion'
  | 'feedback'
  | 'vote'
  | 'space_proposal';

interface VotableIdea {
  id: number;
  title: string;
  description: string;
  category: string;
  trackerStage: string;
  voteCount: number;
  hasVoted: boolean;
  isSimulated: boolean;
}

interface VotableProposal {
  id: number;
  title: string;
  spaceArea: string;
  proposedCondition: string;
  voteCount: number;
  hasVoted: boolean;
  isSimulated: boolean;
}

export function SubmissionChannelClient({
  initialMode = 'idea',
  privacyNotice,
  votableIdeas,
  votableProposals,
}: {
  initialMode?: ChannelMode;
  privacyNotice: string;
  votableIdeas: VotableIdea[];
  votableProposals: VotableProposal[];
}) {
  const [mode, setMode] = useState<ChannelMode>(initialMode);

  // Form state for idea / activity_suggestion / feedback
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(SUBMISSION_CATEGORIES[0]);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [nickname, setNickname] = useState('');

  // Form state for space-change proposal
  const [spaceArea, setSpaceArea] = useState<string>(SPACE_AREAS[0]);
  const [currentCondition, setCurrentCondition] = useState('');
  const [proposedCondition, setProposedCondition] = useState('');
  const [reason, setReason] = useState('');
  const [sketchChoice, setSketchChoice] = useState<string>(PROTOTYPE_SKETCHES[0].id);
  const [uploadedSketchUrl, setUploadedSketchUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [lastSubmittedSummary, setLastSubmittedSummary] = useState<{
    typeLabel: string;
    title: string;
    isAnonymous: boolean;
    nickname: string | null;
  } | null>(null);

  const channelButtons: Array<{
    id: ChannelMode;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'idea',
      label: '1. Share an Idea',
      subtitle: 'Improve our centre',
      icon: Lightbulb,
    },
    {
      id: 'activity_suggestion',
      label: '2. Suggest an Activity',
      subtitle: 'Propose a club or session',
      icon: Sparkles,
    },
    {
      id: 'feedback',
      label: '3. Give Feedback',
      subtitle: 'Tell us how things feel',
      icon: MessageSquareHeart,
    },
    {
      id: 'vote',
      label: '4. Vote on a Proposed Change',
      subtitle: 'Support approved ideas',
      icon: Vote,
    },
    {
      id: 'space_proposal',
      label: 'Propose a Space Change',
      subtitle: 'Before & after room idea',
      icon: Wrench,
    },
  ];

  async function handleSketchUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/uploads', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed.');
        return;
      }
      setUploadedSketchUrl(data.path);
      setSketchChoice(data.path);
    } catch {
      setError('Could not upload image. Please check your connection.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmitStandard(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'vote' || mode === 'space_proposal') return;

    setError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    const clientErrors: Record<string, string[]> = {};
    if (title.trim().length < 4) {
      clientErrors.title = ['Title is required (at least 4 characters).'];
    }
    if (description.trim().length < 10) {
      clientErrors.description = [
        'Please share at least 10 characters of detail so staff can review clearly.',
      ];
    }
    if (!category) {
      clientErrors.category = ['Please select a category.'];
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError(
        'Please fix the highlighted fields below. Your entered text has been kept.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionType: mode,
          title,
          description,
          category,
          isAnonymous,
          nickname: isAnonymous ? '' : nickname,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            'Please fix the highlighted fields. Your entered text has been preserved.',
        );
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }
      const modeLabel =
        mode === 'idea'
          ? 'Idea'
          : mode === 'activity_suggestion'
            ? 'Activity Suggestion'
            : 'Feedback';
      setLastSubmittedSummary({
        typeLabel: modeLabel,
        title: title.trim(),
        isAnonymous,
        nickname: isAnonymous ? null : nickname.trim() || null,
      });
      setSuccessMessage(data.message);
      setTitle('');
      setDescription('');
      setNickname('');
    } catch {
      setError(
        'Network error while saving your submission. Your text is preserved—please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitProposal(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSuccessMessage(null);

    const clientErrors: Record<string, string[]> = {};
    if (title.trim().length < 4) {
      clientErrors.title = ['Proposal title is required (at least 4 characters).'];
    }
    if (description.trim().length < 10) {
      clientErrors.description = ['Overview description must be at least 10 characters.'];
    }
    if (currentCondition.trim().length < 8) {
      clientErrors.currentCondition = [
        'Describe the current space condition (at least 8 characters).',
      ];
    }
    if (proposedCondition.trim().length < 8) {
      clientErrors.proposedCondition = [
        'Describe the proposed space condition (at least 8 characters).',
      ];
    }
    if (reason.trim().length < 8) {
      clientErrors.reason = ['Explain why this change helps (at least 8 characters).'];
    }
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError(
        'Please fix the highlighted fields below. Your entered text has been kept.',
      );
      return;
    }

    setSubmitting(true);
    const chosenSketch = uploadedSketchUrl || sketchChoice;
    const sketchObj = PROTOTYPE_SKETCHES.find((s) => s.id === chosenSketch);

    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          spaceArea,
          currentCondition,
          proposedCondition,
          reason,
          sketchChoice: chosenSketch,
          sketchAlt: sketchObj?.alt ?? 'Youth space-change sketch',
          isAnonymous,
          nickname: isAnonymous ? '' : nickname,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            'Please review the highlighted fields. Your entered text has been preserved.',
        );
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        return;
      }
      setLastSubmittedSummary({
        typeLabel: 'Space-Change Proposal',
        title: title.trim(),
        isAnonymous,
        nickname: isAnonymous ? null : nickname.trim() || null,
      });
      setSuccessMessage(data.message);
      setTitle('');
      setDescription('');
      setCurrentCondition('');
      setProposedCondition('');
      setReason('');
      setNickname('');
      setUploadedSketchUrl('');
    } catch {
      setError(
        'Network error while saving proposal. Your text is preserved—please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Step Guide Banner */}
      <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4 text-xs sm:text-sm text-brand-900">
        <p className="font-bold">How the Youth Voice Channel works:</p>
        <p className="mt-1 text-brand-800">
          1. Choose a submission type below → 2. Fill the short form (anonymous by default) → 3. Staff review for safety → 4. Approved ideas appear publicly for voting and tracking.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
        <div>
          <p className="font-bold">Privacy &amp; Safety Promise</p>
          <p className="mt-0.5">{privacyNotice}</p>
        </div>
      </div>

      {/* Submission Type Selector */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {channelButtons.map((btn) => {
          const Icon = btn.icon;
          const active = mode === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                setMode(btn.id);
                setError(null);
                setFieldErrors({});
                setSuccessMessage(null);
              }}
              className={`flex min-h-[68px] flex-col items-start justify-center rounded-2xl border p-3.5 text-left transition ${
                active
                  ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-brand-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <Icon className={`h-4 w-4 ${active ? 'text-amber-300' : 'text-brand-600'}`} />
                <span>{btn.label}</span>
              </div>
              <span className={`mt-1 text-xs ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                {btn.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Success Confirmation */}
      {successMessage && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div className="space-y-2">
              <p className="font-bold text-base">Submission Received!</p>
              <p className="text-sm">{successMessage}</p>
              {lastSubmittedSummary && (
                <p className="rounded-lg bg-white/80 px-3 py-2 text-xs text-emerald-900 border border-emerald-200">
                  <strong>{lastSubmittedSummary.typeLabel}:</strong>{' '}
                  {lastSubmittedSummary.title} ·{' '}
                  {lastSubmittedSummary.isAnonymous
                    ? 'Submitted anonymously'
                    : `Nickname: ${lastSubmittedSummary.nickname || 'None'}`}
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/ideas"
                  className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  View Approved Ideas
                </Link>
                <Link
                  href="/tracker"
                  className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  Open Idea-to-Action Tracker
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 4: Vote on Approved Proposals */}
      {mode === 'vote' ? (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Vote on Approved Ideas &amp; Space Changes
              </h2>
              <p className="text-sm text-slate-600">
                Tap Vote on any staff-approved item below. Want to suggest a room change instead?{' '}
                <button
                  type="button"
                  onClick={() => setMode('space_proposal')}
                  className="font-semibold text-brand-700 underline"
                >
                  Submit a Space-Change Proposal
                </button>
              </p>
            </div>
            <Link
              href="/vote"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Full Voting Page
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {votableIdeas.map((idea) => (
              <div
                key={`sub-${idea.id}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StageBadge stage={idea.trackerStage} />
                    <SimulatedBadge isSimulated={idea.isSimulated} />
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{idea.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{idea.description}</p>
                </div>
              <div className="mt-4">
                  <VoteButton
                    targetType="submission"
                    targetId={idea.id}
                    initialCount={idea.voteCount}
                    initialHasVoted={idea.hasVoted}
                    onVoted={() => {
                      setLastSubmittedSummary({
                        typeLabel: 'Vote on Proposed Change',
                        title: idea.title,
                        isAnonymous: true,
                        nickname: null,
                      });
                      setSuccessMessage(
                        `Your anonymous vote for "${idea.title}" was counted! No personal data was stored.`,
                      );
                    }}
                  />
                </div>
              </div>
            ))}

            {votableProposals.map((prop) => (
              <div
                key={`prop-${prop.id}`}
                className="flex flex-col justify-between rounded-xl border border-brand-200 bg-brand-50/40 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
                      Space Proposal · {prop.spaceArea}
                    </span>
                    <SimulatedBadge isSimulated={prop.isSimulated} />
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{prop.title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{prop.proposedCondition}</p>
                </div>
                <div className="mt-4">
                  <VoteButton
                    targetType="space_proposal"
                    targetId={prop.id}
                    initialCount={prop.voteCount}
                    initialHasVoted={prop.hasVoted}
                    onVoted={() => {
                      setLastSubmittedSummary({
                        typeLabel: 'Vote on Space Proposal',
                        title: prop.title,
                        isAnonymous: true,
                        nickname: null,
                      });
                      setSuccessMessage(
                        `Your anonymous vote for "${prop.title}" was counted! No personal data was stored.`,
                      );
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : mode === 'space_proposal' ? (
        /* Space-Change Proposal Form */
        <form
          noValidate
          onSubmit={handleSubmitProposal}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Propose a Space Change (Before &amp; After)
            </h2>
            <p className="text-sm text-slate-600">
              Suggest how we can improve a shared room or corner. Staff approval is required before publishing.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Proposal Title *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Cozy Cushion Reading Corner"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              />
              {fieldErrors.title && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.title[0]}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Centre Space Area *
              </label>
              <select
                value={spaceArea}
                onChange={(e) => setSpaceArea(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              >
                {SPACE_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Overview Description *
            </label>
            <textarea
              required
              rows={2}
              maxLength={1200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize your space improvement idea..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.description[0]}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Current Space Condition (Before) *
              </label>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={currentCondition}
                onChange={(e) => setCurrentCondition(e.target.value)}
                placeholder="What does the space look like right now?"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              />
              {fieldErrors.currentCondition && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.currentCondition[0]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Proposed Space Condition (After) *
              </label>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={proposedCondition}
                onChange={(e) => setProposedCondition(e.target.value)}
                placeholder="How would the space work after this change?"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
              />
              {fieldErrors.proposedCondition && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.proposedCondition[0]}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Reason for the Change *
            </label>
            <textarea
              required
              rows={2}
              maxLength={600}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="How will this help young people feel welcome, safe, or creative?"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.reason && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.reason[0]}</p>
            )}
          </div>

          {/* Prototype Sketch Picker or Safe Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              Optional Layout Sketch or Safe Prototype Image
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Choose a built-in prototype sketch
                </label>
                <select
                  value={uploadedSketchUrl ? '' : sketchChoice}
                  onChange={(e) => {
                    setUploadedSketchUrl('');
                    setSketchChoice(e.target.value);
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {PROTOTYPE_SKETCHES.map((sk) => (
                    <option key={sk.id} value={sk.id}>
                      {sk.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600">
                  Or upload a safe room sketch (PNG/JPG/WEBP, max 2 MB, no people)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleSketchUpload}
                  className="mt-1 block w-full text-xs text-slate-600"
                />
                {uploading && (
                  <p className="mt-1 text-xs text-brand-700">Uploading sketch...</p>
                )}
              </div>
            </div>
            <PrototypeSketchPreview sketchChoice={uploadedSketchUrl || sketchChoice} />
          </div>

          {/* Anonymous Toggle */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <label className="flex min-h-[44px] items-center gap-3 text-sm font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-5 w-5 shrink-0 rounded border-slate-300 text-brand-600"
              />
              Submit anonymously (recommended — no identifying information stored)
            </label>
            {!isAnonymous && (
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Optional First Name or Nickname (max 40 chars)
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g., ReadingCircle"
                  className="mt-1 w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="min-h-[48px] w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
          >
            {submitting ? 'Submitting Proposal...' : 'Submit Space-Change Proposal'}
          </button>
        </form>
      ) : (
        /* Modes 1, 2, 3: Idea / Activity Suggestion / Feedback */
        <form
          noValidate
          onSubmit={handleSubmitStandard}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {mode === 'idea' && 'Share an Idea for the Centre'}
              {mode === 'activity_suggestion' && 'Suggest a Centre Activity or Club'}
              {mode === 'feedback' && 'Give Honest Feedback'}
            </h2>
            <p className="text-sm text-slate-600">
              {mode === 'idea' &&
                'Tell us what would make the centre better, calmer, fairer, or more fun.'}
              {mode === 'activity_suggestion' &&
                'Suggest a workshop, peer-learning hangout, art project, or tournament.'}
              {mode === 'feedback' &&
                'Share what is working well or what needs care. Feedback stays private until reviewed.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="sub-title"
                className="block text-sm font-semibold text-slate-800"
              >
                Title *
              </label>
              <span className="text-xs text-slate-400">{title.length}/120</span>
            </div>
            <input
              id="sub-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                mode === 'activity_suggestion'
                  ? 'e.g., Saturday Comic Drawing Circle'
                  : mode === 'feedback'
                    ? 'e.g., Afternoon sound volume in study corner'
                    : 'e.g., Add labelled bins for recycled craft supplies'
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.title[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="sub-category"
              className="block text-sm font-semibold text-slate-800"
            >
              Relevant Category *
            </label>
            <select
              id="sub-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            >
              {SUBMISSION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="sub-desc"
                className="block text-sm font-semibold text-slate-800"
              >
                Details *
              </label>
              <span className="text-xs text-slate-400">
                {description.length}/1500
              </span>
            </div>
            <textarea
              id="sub-desc"
              required
              rows={4}
              maxLength={1500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain your idea, activity, or feedback clearly (no phone numbers or personal details)..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.description[0]}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <label className="flex min-h-[44px] items-center gap-3 text-sm font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-5 w-5 shrink-0 rounded border-slate-300 text-brand-600"
              />
              Submit anonymously (no name or personal detail saved)
            </label>
            {!isAnonymous && (
              <div>
                <label
                  htmlFor="sub-nick"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Optional First Name or Nickname (never required)
                </label>
                <input
                  id="sub-nick"
                  type="text"
                  maxLength={40}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g., StarSketcher"
                  className="mt-1 w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              All submissions enter the private Staff Moderation Queue before public display.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
            >
              {submitting ? 'Submitting...' : 'Submit Safely'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
