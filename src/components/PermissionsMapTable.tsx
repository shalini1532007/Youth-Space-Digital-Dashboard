import React from 'react';
import { PERMISSIONS_MATRIX } from '@/lib/constants';

export function PermissionsMapTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            <th className="px-4 py-3 font-semibold">Component &amp; Record</th>
            <th className="px-4 py-3 font-semibold">Visibility</th>
            <th className="px-4 py-3 font-semibold">Young People (Public)</th>
            <th className="px-4 py-3 font-semibold">Youth Leaders</th>
            <th className="px-4 py-3 font-semibold">Staff Administrators</th>
            <th className="px-4 py-3 font-semibold">Moderation &amp; Privacy Rule</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {PERMISSIONS_MATRIX.map((row) => (
            <tr key={`${row.component}-${row.recordType}`} className="align-top hover:bg-slate-50/70">
              <td className="px-4 py-3">
                <p className="font-semibold text-slate-900">{row.recordType}</p>
                <p className="text-[11px] text-brand-700 font-medium">{row.component}</p>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    row.visibility === 'Public (Approved Only)'
                      ? 'bg-emerald-50 text-emerald-700'
                      : row.visibility === 'Youth Leaders & Staff'
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {row.visibility}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600">{row.youngPeople}</td>
              <td className="px-4 py-3 text-slate-600">{row.youthLeaders}</td>
              <td className="px-4 py-3 text-slate-600">{row.staffAdmins}</td>
              <td className="px-4 py-3 text-slate-700 font-medium">{row.approvalRule}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
