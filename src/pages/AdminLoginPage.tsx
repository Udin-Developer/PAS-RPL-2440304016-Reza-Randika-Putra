import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal';
import { PasswordInput } from '../components/PasswordInput';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';

interface AdminLoginPageProps {
  navigate: (route: AppRoute) => void;
}

export function AdminLoginPage({ navigate }: AdminLoginPageProps) {
  const { loginAdminPortal } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const result = loginAdminPortal(email, password);
    if (!result.ok) {
      setError(result.error || 'Gagal masuk ke Portal Admin.');
      return;
    }

    navigate('/pesanan');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-slate-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              StokKu UMKM
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Portal Utama
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            Portal Admin Petugas
          </h1>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Akses operasional terbatas khusus Petugas untuk verifikasi pembayaran, pemrosesan
            pesanan, dan pengelolaan stok gudang.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-950/50 px-3.5 py-3 text-sm text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-slate-200 mb-1.5"
              >
                Email Petugas
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="petugas@domain.id"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              />
            </div>

            <PasswordInput
              id="admin-password"
              label="Kata Sandi"
              value={password}
              onChange={setPassword}
              placeholder="Masukkan kata sandi petugas"
              autoComplete="current-password"
              dark
            />

            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
              >
                Lupa kata sandi petugas?
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Masuk Portal Petugas
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-slate-800 text-xs text-slate-500 leading-relaxed">
            Bukan petugas operasional? Pelanggan dan Pemilik Usaha silakan masuk melalui{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-slate-300 hover:text-white underline"
            >
              Portal Utama
            </button>
            .
          </p>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-600">
        StokKu UMKM · Akses Terbatas Operasional
      </footer>

      <ForgotPasswordModal
        open={forgotOpen}
        portal="admin"
        onClose={() => setForgotOpen(false)}
        onSuccess={(updatedEmail) => {
          setEmail(updatedEmail);
          setPassword('');
        }}
      />
    </div>
  );
}
