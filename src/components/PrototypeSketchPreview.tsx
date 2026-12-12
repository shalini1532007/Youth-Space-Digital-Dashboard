import React from 'react';

export function PrototypeSketchPreview({
  sketchChoice,
  alt,
}: {
  sketchChoice: string | null | undefined;
  alt?: string | null;
}) {
  if (!sketchChoice) return null;

  if (sketchChoice.startsWith('/api/uploads/')) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sketchChoice}
          alt={alt || 'Uploaded space-change sketch'}
          className="h-44 w-full object-contain bg-white"
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <svg
        viewBox="0 0 320 140"
        className="h-36 w-full"
        role="img"
        aria-label={alt || 'Prototype space sketch'}
      >
        <rect
          x="6"
          y="6"
          width="308"
          height="128"
          rx="10"
          fill="#ffffff"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        {sketchChoice === 'sketch-reading-pod' && (
          <>
            <rect x="20" y="20" width="90" height="22" rx="4" fill="#d3f2ea" stroke="#219685" />
            <text x="65" y="35" textAnchor="middle" fontSize="10" fill="#154d47">Bookshelf</text>
            <circle cx="80" cy="88" r="22" fill="#ffefd4" stroke="#f97d10" />
            <circle cx="145" cy="92" r="22" fill="#ffefd4" stroke="#f97d10" />
            <circle cx="210" cy="88" r="22" fill="#ffefd4" stroke="#f97d10" />
            <rect x="245" y="30" width="46" height="80" rx="8" fill="#eefaf7" stroke="#219685" />
            <text x="268" y="74" textAnchor="middle" fontSize="10" fill="#154d47">Lamp</text>
          </>
        )}
        {sketchChoice === 'sketch-art-wall' && (
          <>
            <rect x="24" y="20" width="272" height="58" rx="6" fill="#eefaf7" stroke="#219685" strokeDasharray="4 3" />
            <text x="160" y="52" textAnchor="middle" fontSize="12" fill="#154d47">Shared Pegboard &amp; Art Wall</text>
            <rect x="34" y="92" width="70" height="28" rx="4" fill="#ffefd4" stroke="#f97d10" />
            <rect x="125" y="92" width="70" height="28" rx="4" fill="#ffefd4" stroke="#f97d10" />
            <rect x="216" y="92" width="70" height="28" rx="4" fill="#ffefd4" stroke="#f97d10" />
          </>
        )}
        {sketchChoice === 'sketch-courtyard-bench' && (
          <>
            <path d="M 40 42 Q 160 14 280 42" fill="none" stroke="#219685" strokeWidth="4" />
            <text x="160" y="58" textAnchor="middle" fontSize="11" fill="#154d47">Shade Canopy</text>
            <rect x="46" y="80" width="90" height="24" rx="12" fill="#ffefd4" stroke="#f97d10" />
            <rect x="184" y="80" width="90" height="24" rx="12" fill="#ffefd4" stroke="#f97d10" />
            <circle cx="160" cy="92" r="14" fill="#d3f2ea" stroke="#219685" />
          </>
        )}
        {sketchChoice === 'sketch-study-tables' && (
          <>
            <rect x="34" y="28" width="95" height="40" rx="6" fill="#eefaf7" stroke="#219685" />
            <rect x="186" y="28" width="95" height="40" rx="6" fill="#eefaf7" stroke="#219685" />
            <rect x="108" y="86" width="104" height="30" rx="6" fill="#ffefd4" stroke="#f97d10" />
            <text x="160" y="105" textAnchor="middle" fontSize="10" fill="#c24907">Peer Easel</text>
          </>
        )}
      </svg>
      <p className="mt-1.5 text-[11px] text-slate-600">{alt || 'Prototype layout sketch'}</p>
    </div>
  );
}
