import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, MapPin, Sparkles } from 'lucide-react';
import { getPublishedActivities } from '@/lib/data';
import { SimulatedBadge, StatusBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function ActivitiesPage() {
  const list = await getPublishedActivities();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Component 3 · Centre Schedule
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Centre Activities Schedule
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Weekly workshops, peer mentoring, and open studio hours happening across the centre.
          </p>
        </div>
        <Link
          href="/submit?type=activity_suggestion"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <Sparkles className="h-4 w-4" />
          Suggest an Activity
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No published activities yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((act) => (
            <article
              key={act.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={act.status} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {act.frequency}
                  </span>
                </div>
                <SimulatedBadge isSimulated={act.isSimulated} />
              </div>

              <h2 className="mt-3 text-lg font-bold text-slate-900">{act.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600">{act.description}</p>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-brand-600" />
                  {act.activityDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-600" />
                  {act.timeSlot}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-600" />
                  {act.spaceName}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
