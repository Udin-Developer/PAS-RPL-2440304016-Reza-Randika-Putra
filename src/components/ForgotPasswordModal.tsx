import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AuthPortal } from '../types';
import { PasswordInput } from './PasswordInput';

interface ForgotPasswordModalProps {
  open: boolean;
  portal: AuthPortal;
  onClose: () => void;
  onSuccess?: (email: string) => void;
}

export function ForgotPasswordModal({
  open,
  portal,
  onClose,
  onSuccess,
}: ForgotPasswordModalProps) {
  const { requestPasswordResetOtp, verifyPasswordResetOtp, completePasswordReset } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const dark = portal === 'admin';

  const resetAndClose = () => {
    setStep(1);
    setEmail('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    onClose();
  };

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = requestPasswordResetOtp(email, portal);
    if (!result.ok) {
      setError(result.error || 'Gagal mengirim OTP.');
      return;
    }
    setStep(2);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = verifyPasswordResetOtp(email, portal, otp);
    if (!result.ok) {
      setError(result.error || 'Kode OTP tidak valid.');
      return;
    }
    setStep(3);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    const result = completePasswordReset(email, portal, otp, newPassword);
    if (!result.ok) {
      setError(result.error || 'Gagal memperbarui kata sandi.');
      return;
    }
    const updatedEmail = email.trim();
    resetAndClose();
    if (onSuccess) onSuccess(updatedEmail);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
    >
      <div
        className={`w-full max-w-md rounded-xl border shadow-2xl ${
          dark
            ? 'border-slate-800 bg-slate-900 text-slate-100'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div
          className={`flex items-center justify-between px-5 py-4 border-b ${
            dark ? 'border-slate-800' : 'border-slate-100'
          }`}
        >
          <div>
            <h2
              id="forgot-password-title"
              className="font-display text-base font-semibold"
            >
              Atur Ulang Kata Sandi
            </h2>
            <p className={`text-xs mt-0.5 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              Langkah {step} dari 3 ·{' '}
              {step === 1
                ? 'Verifikasi Email'
                : step === 2
                  ? 'Validasi Kode OTP'
                  : 'Kata Sandi Baru'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup modal lupa kata sandi"
            className={`p-1.5 rounded-lg transition-colors ${
              dark
                ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors ${
                  idx <= step
                    ? 'bg-emerald-500'
                    : dark
                      ? 'bg-slate-800'
                      : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="p-5">
          {error && (
            <div
              role="alert"
              className={`mb-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs ${
                dark
                  ? 'border-red-500/30 bg-red-950/50 text-red-300'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <p className={`text-sm leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                Masukkan alamat email terdaftar pada{' '}
                {dark ? 'Portal Admin Petugas' : 'Portal Utama StokKu UMKM'}. Kode OTP 6-digit
                akan dikirim melalui notifikasi layanan email lokal.
              </p>
              <div>
                <label
                  htmlFor="fp-email"
                  className={`block text-sm font-medium mb-1.5 ${
                    dark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  Alamat Email Terdaftar
                </label>
                <div className="relative">
                  <Mail
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      dark ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  />
                  <input
                    id="fp-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@domain.id"
                    className={`w-full rounded-lg border pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 ${
                      dark
                        ? 'border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-emerald-500/25'
                        : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-emerald-600/20'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    dark
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors"
                >
                  Kirim Kode OTP
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div
                className={`rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
                  dark
                    ? 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                Kode OTP 6-digit untuk <span className="font-semibold">{email}</span> telah
                ditampilkan pada panel notifikasi Layanan Email Lokal di pojok kanan atas layar.
              </div>

              <div>
                <label
                  htmlFor="fp-otp"
                  className={`block text-sm font-medium mb-1.5 ${
                    dark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  Kode OTP 6-Digit
                </label>
                <div className="relative">
                  <ShieldCheck
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      dark ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  />
                  <input
                    id="fp-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className={`w-full rounded-lg border pl-10 pr-3.5 py-2.5 font-mono text-base tracking-[0.25em] tabular-nums focus:outline-none focus:ring-2 ${
                      dark
                        ? 'border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500/25'
                        : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-300 focus:border-emerald-600 focus:ring-emerald-600/20'
                    }`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                    dark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Ganti Email
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => requestPasswordResetOtp(email, portal)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      dark
                        ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Kirim Ulang
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors"
                  >
                    Verifikasi OTP
                  </button>
                </div>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div
                className={`flex items-center gap-2 text-xs ${
                  dark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>OTP terverifikasi untuk {email}. Buat kata sandi baru Anda.</span>
              </div>

              <PasswordInput
                id="fp-new-password"
                label="Kata Sandi Baru"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                dark={dark}
              />

              <PasswordInput
                id="fp-confirm-password"
                label="Konfirmasi Kata Sandi Baru"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Ulangi kata sandi baru"
                autoComplete="new-password"
                dark={dark}
              />

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                    dark
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Simpan Kata Sandi
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
