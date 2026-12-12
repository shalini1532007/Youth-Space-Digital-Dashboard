'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, QrCode } from 'lucide-react';

export function QrCodeCard({ path = '/submit' }: { path?: string }) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [fullUrl, setFullUrl] = useState<string>(path);

  useEffect(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
    const target = `${origin}${path}`;
    setFullUrl(target);
    QRCode.toString(target, {
      type: 'svg',
      width: 180,
      margin: 1,
      color: { dark: '#14403b', light: '#ffffff' },
    })
      .then((svg) => setSvgMarkup(svg))
      .catch(() => setSvgMarkup(''));
  }, [path]);

  return (
    <div className="rounded-2xl border border-brand-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
          {svgMarkup ? (
            <div
              className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          ) : (
            <QrCode className="h-16 w-16 text-brand-600" />
          )}
        </div>
        <div className="space-y-2 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
            Scan to Participate · No Login Required
          </p>
          <h3 className="text-base font-bold text-slate-900">
            Youth Voice QR Entry Point
          </h3>
          <p className="text-xs text-slate-600">
            Print and place this QR code in the centre commons. Young people can scan it on any smartphone to share ideas, suggest activities, give feedback, or vote.
          </p>
          <p className="break-all rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700">
            {fullUrl}
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print QR Poster
          </button>
        </div>
      </div>
    </div>
  );
}
