import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Mail,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast, emailNotifications, dismissEmailNotification } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyOtp = (id: string, otpCode: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(otpCode).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  if (toasts.length === 0 && emailNotifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-[80] flex flex-col gap-3 w-full max-w-sm pointer-events-none px-4 sm:px-0"
    >
      {emailNotifications.map((mail) => (
        <div
          key={mail.id}
          className="pointer-events-auto rounded-xl border border-slate-700 bg-slate-900 text-slate-100 shadow-lg p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-emerald-400">Layanan Email Lokal</p>
                <p className="text-sm font-semibold text-white truncate">{mail.subject}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  Kepada: {mail.recipientEmail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissEmailNotification(mail.id)}
              aria-label="Tutup notifikasi email"
              className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2">
            <div>
              <span className="block text-[11px] text-slate-400">Kode Verifikasi OTP</span>
              <span className="font-mono text-lg font-semibold tracking-widest text-emerald-400 tabular-nums">
                {mail.otpCode}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyOtp(mail.id, mail.otpCode)}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedId === mail.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Salin OTP
                </>
              )}
            </button>
          </div>
        </div>
      ))}

      {toasts.map((toast) => {
        const styleMap = {
          success: {
            wrap: 'border-emerald-200 bg-white text-slate-900',
            icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
          },
          error: {
            wrap: 'border-red-200 bg-white text-slate-900',
            icon: <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />,
          },
          warning: {
            wrap: 'border-amber-200 bg-white text-slate-900',
            icon: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
          },
          info: {
            wrap: 'border-sky-200 bg-white text-slate-900',
            icon: <Info className="w-5 h-5 text-sky-600 shrink-0" />,
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border shadow-lg p-3.5 ${styleMap.wrap}`}
          >
            <div className="mt-0.5">{styleMap.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
