'use client';

import React, { useState } from 'react';
import { ThumbsUp } from 'lucide-react';

export function VoteButton({
  targetType,
  targetId,
  initialCount,
  initialHasVoted,
  onVoted,
}: {
  targetType: 'submission' | 'space_proposal';
  targetId: number;
  initialCount: number;
  initialHasVoted: boolean;
  onVoted?: (newCount: number) => void;
}) {
  const [count, setCount] = useState(initialCount);
  const [hasVoted, setHasVoted] = useState(initialHasVoted);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleVote() {
    if (loading || hasVoted) return;
    setLoading(true);
    setMessage(null);
    setIsError(false);

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setIsError(true);
        setMessage(data.error || 'Could not record vote.');
        if (res.status === 409) {
          setHasVoted(true);
        }
        return;
      }
      setCount(data.voteCount);
      setHasVoted(true);
      setMessage('Vote recorded anonymously! Thank you.');
      onVoted?.(data.voteCount);
    } catch {
      setIsError(true);
      setMessage('Network error while voting. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={handleVote}
        disabled={loading || hasVoted}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
          hasVoted
            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 cursor-default'
            : 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 disabled:opacity-60'
        }`}
      >
        <ThumbsUp className="h-4 w-4" />
        <span>{hasVoted ? 'Voted' : loading ? 'Saving vote...' : 'Vote'}</span>
        <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs font-bold">
          {count}
        </span>
      </button>
      {message && (
        <p
          className={`text-xs font-medium ${
            isError ? 'text-rose-600' : 'text-emerald-700'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
