import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { Product } from '../types';

interface ProductImageProps {
  product: Product;
  className?: string;
}

export function ProductImage({ product, className = 'aspect-[4/3] w-full' }: ProductImageProps) {
  const [imgError, setImgError] = useState(false);

  if (product.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const preset = product.visualPreset ?? 'default';

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-100 via-stone-100 to-slate-200/80 flex items-center justify-center ${className}`}
      role="img"
      aria-label={product.name}
    >
      {preset === 'gula-aren' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgAren" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5f3ef" />
              <stop offset="100%" stopColor="#e7e1d7" />
            </linearGradient>
            <linearGradient id="pouchAren" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8c5a32" />
              <stop offset="100%" stopColor="#5e3a1e" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgAren)" />
          <ellipse cx="160" cy="200" rx="88" ry="14" fill="#c7bfb2" opacity="0.55" />
          <path
            d="M110 46 L210 46 L222 192 Q222 200 212 200 L108 200 Q98 200 98 192 Z"
            fill="url(#pouchAren)"
          />
          <rect x="114" y="54" width="92" height="5" rx="2.5" fill="#462812" opacity="0.45" />
          <rect x="118" y="84" width="84" height="84" rx="4" fill="#f7f3eb" />
          <text
            x="160"
            y="112"
            textAnchor="middle"
            fill="#4a2b13"
            fontSize="12"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            GULA AREN
          </text>
          <text
            x="160"
            y="128"
            textAnchor="middle"
            fill="#7c4d26"
            fontSize="9"
            fontWeight="600"
            fontFamily="DM Sans, sans-serif"
          >
            SEMUT ORGANIK
          </text>
          <line x1="136" y1="138" x2="184" y2="138" stroke="#c89e74" strokeWidth="1" />
          <text
            x="160"
            y="154"
            textAnchor="middle"
            fill="#6b4b2a"
            fontSize="8.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            400g · BANTEN
          </text>
          <circle cx="242" cy="184" r="18" fill="#d9c8b4" />
          <circle cx="242" cy="184" r="13" fill="#9a6434" />
        </svg>
      )}

      {preset === 'tas-pandan' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgPandan" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f1f5f2" />
              <stop offset="100%" stopColor="#dfe7e1" />
            </linearGradient>
            <pattern id="weave" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#c7ab7c" />
              <path d="M0 6 H12 M6 0 V12" stroke="#ad8f5f" strokeWidth="1.2" />
              <rect x="0" y="0" width="6" height="6" fill="#d4bc91" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="320" height="240" fill="url(#bgPandan)" />
          <ellipse cx="160" cy="204" rx="92" ry="13" fill="#b7c2b9" opacity="0.5" />
          <path
            d="M126 92 C126 52, 194 52, 194 92"
            fill="none"
            stroke="#755a36"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M92 92 L228 92 L216 196 Q215 202 208 202 L112 202 Q105 202 104 196 Z"
            fill="url(#weave)"
            stroke="#9a7d50"
            strokeWidth="2"
          />
          <rect x="92" y="92" width="136" height="14" rx="3" fill="#8b6d43" />
          <rect x="134" y="132" width="52" height="30" rx="3" fill="#f8f6f1" />
          <text
            x="160"
            y="146"
            textAnchor="middle"
            fill="#3f3322"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            PANDAN
          </text>
          <text
            x="160"
            y="157"
            textAnchor="middle"
            fill="#6c593c"
            fontSize="7.5"
            fontFamily="IBM Plex Mono, monospace"
          >
            JOGJA
          </text>
        </svg>
      )}

      {preset === 'minyak-vco' && (
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bgVco" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3f7f6" />
              <stop offset="100%" stopColor="#e2ece9" />
            </linearGradient>
            <linearGradient id="glassVco" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#e9f4f0" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#d4e7e0" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#bgVco)" />
          <ellipse cx="160" cy="204" rx="70" ry="11" fill="#b7cac4" opacity="0.55" />
          <rect x="142" y="42" width="36" height="22" rx="4" fill="#1e293b" />
          <rect x="147" y="64" width="26" height="16" fill="#d9ebe5" />
          <path
            d="M147 80 Q122 86 122 108 L122 192 Q122 202 132 202 L188 202 Q198 202 198 192 L198 108 Q198 86 173 80 Z"
            fill="url(#glassVco)"
            stroke="#b6cfc7"
            strokeWidth="1.5"
          />
          <rect x="128" y="114" width="64" height="62" rx="3" fill="#ffffff" stroke="#d1e2dc" />
          <text
            x="160"
            y="134"
            textAnchor="middle"
            fill="#065f46"
            fontSize="11"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            PURE VCO
          </text>
          <text
            x="160"
            y="148"
            textAnchor="middle"
            fill="#475569"
            fontSize="7.5"
            fontFamily="DM Sans, sans-serif"
          >
            COLD-PRESSED
          </text>
          <text
            x="160"
            y="164"
            textAnchor="middle"
            fill="#0f766e"
            fontSize="8"
            fontFamily="IBM Plex Mono, monospace"
          >
            250 ml
          </text>
          <circle cx="222" cy="186" r="16" fill="#5c4033" />
          <circle cx="222" cy="186" r="11" fill="#ffffff" />
          <circle cx="222" cy="186" r="6" fill="#eef4f2" />
        </svg>
      )}

      {preset === 'default' && (
        <div className="flex flex-col items-center justify-center px-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 shadow-xs">
            <Package className="w-6 h-6" />
          </div>
          <p className="mt-2.5 font-mono text-xs text-slate-500">{product.sku}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-700 line-clamp-1">{product.name}</p>
        </div>
      )}
    </div>
  );
}
