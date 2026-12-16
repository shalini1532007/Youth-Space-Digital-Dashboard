'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { AlertTriangle, Printer, QrCode } from 'lucide-react';

function isTestOrLocalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.endsWith('.local') ||
      host.includes('test') ||
      host.includes('demo')
    );
  } catch {
    return true;
  }
}

export function QrCodeCard({ path = '/submit' }: { path?: string }) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [fullUrl, setFullUrl] = useState<string>(
    `http://localhost:3000${path}`,
  );
  const [isTestLink, setIsTestLink] = useState<boolean>(true);

  useEffect(() => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost:3000';
    const target = `${origin}${path}`;
    setFullUrl(target);
    setIsTestLink(isTestOrLocalUrl(target));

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
      <div className="flex flex-col items-center gap-4 sm:flex-row">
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
        <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              Scan to Participate · No Login Required
            </span>
            {isTestLink && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                <AlertTriangle className="h-3 w-3 text-amber-600" />
                TEST / LOCAL DEMO QR LINK
              </span>
            )}
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Youth Voice QR Entry Point
          </h3>
          <p className="text-xs text-slate-600">
            Scan this QR code on any smartphone to open the mobile-first submission form (Share an Idea, Suggest an Activity, Give Feedback, or Vote on a Proposed Change).
            {isTestLink &&
              ' Labeled as a test address because it points to a local or team-controlled demo URL rather than a live centre link.'}
          </p>
          <p className="break-all rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700">
            {fullUrl}
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Print QR Poster
          </button>
        </div>
      </div>
    </div>
  );
}
