import React from 'react';
import Link from 'next/link';
import { Clock, MapPin, Sparkles, Users } from 'lucide-react';
import { getClubsList } from '@/lib/data';
import { CLUB_CATEGORIES } from '@/lib/constants';
import { SimulatedBadge, StatusBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function ClubsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const activeCat = sp.category || 'all';
  const allClubs = await getClubsList();
  const filtered =
    activeCat === 'all'
      ? allClubs
      : allClubs.filter((c) => c.category === activeCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 3 · Clubs &amp; Peer Learning
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Clubs and Peer-Learning Sessions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Youth-led and staff-supported circles across Art, Reading, Games, Music, Conversations, and Peer Learning.
          </p>
        </div>
        <Link
          href="/submit?type=activity_suggestion"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Sparkles className="h-4 w-4" />
          Suggest a New Club
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Link
          href="/clubs"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
            activeCat === 'all'
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          All ({allClubs.length})
        </Link>
        {CLUB_CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/clubs?category=${encodeURIComponent(cat)}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              activeCat === cat
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((club) => (
          <article
            key={club.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  {club.category}
                </span>
                <StatusBadge status={club.status} />
              </div>
              <SimulatedBadge isSimulated={club.isSimulated} />
            </div>

            <h2 className="mt-3 text-lg font-bold text-slate-900">{club.name}</h2>
            <p className="mt-1.5 text-sm text-slate-600">{club.description}</p>

            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <p className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-brand-600" />
                <span>{club.scheduleSummary}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand-600" />
                <span>{club.spaceName}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-brand-600" />
                <span>Anchored by: {club.facilitatorRole}</span>
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
