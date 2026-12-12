import React from 'react';
import { CalendarDays, Clock, Tag } from 'lucide-react';
import { getPublishedEvents } from '@/lib/data';
import { SimulatedBadge, StatusBadge } from '@/components/SimulatedBadge';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const list = await getPublishedEvents();
  const upcoming = list.filter((e) => e.status === 'upcoming' || e.status === 'ongoing');
  const past = list.filter((e) => e.status === 'completed' || e.status === 'cancelled');

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          Component 3 · Events Calendar
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Upcoming Events Calendar
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Open mic nights, youth governance check-ins, festivals, and special workshops.
        </p>
      </div>

      {/* Calendar Highlights Strip */}
      <section className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
        <h2 className="text-sm font-bold text-brand-900 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-brand-700" />
          At-a-Glance Calendar Dates
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
          {upcoming.map((ev) => (
            <div
              key={`cal-${ev.id}`}
              className="rounded-xl border border-brand-200 bg-white p-3"
            >
              <p className="text-xs font-bold text-brand-700">{ev.eventDate}</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">{ev.name}</p>
              <p className="text-xs text-slate-500">
                {ev.startTime} – {ev.endTime}
              </p>
            </div>
          ))}
          {upcoming.length === 0 && (
            <p className="text-xs text-slate-600">No upcoming dates scheduled yet.</p>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Upcoming &amp; Ongoing Events ({upcoming.length})
        </h2>
        <div className="space-y-3">
          {upcoming.map((ev) => (
            <article
              key={ev.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={ev.status} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                    <Tag className="h-3 w-3" />
                    {ev.category}
                  </span>
                </div>
                <SimulatedBadge isSimulated={ev.isSimulated} />
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{ev.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{ev.description}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
                  {ev.eventDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-600" />
                  {ev.startTime} – {ev.endTime}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            Completed &amp; Past Events ({past.length})
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {past.map((ev) => (
              <article
                key={ev.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={ev.status} />
                  <SimulatedBadge isSimulated={ev.isSimulated} />
                </div>
                <h3 className="mt-2 font-bold text-slate-900">{ev.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{ev.description}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {ev.eventDate} · {ev.category}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
