import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Shield, Store, UserPlus } from 'lucide-react';
import { PasswordInput } from '../components/PasswordInput';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';

interface RegisterPageProps {
  navigate: (route: AppRoute) => void;
}

export function RegisterPage({ navigate }: RegisterPageProps) {
  const { registerCustomer } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    const result = registerCustomer({ name, email, phone, password });
    if (!result.ok) {
      setError(result.error || 'Pendaftaran gagal.');
      return;
    }

    navigate('/katalog');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#/login"
            onClick={(e) => {
              e.preventDefault();
              navigate('/login');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Store className="w-4 h-4" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              StokKu UMKM
            </span>
          </a>

          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Shield className="w-3.5 h-3.5 text-slate-400" />
            Portal Admin Petugas
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke halaman masuk
          </button>

          <h1 className="font-display text-2xl font-bold text-slate-900">
            Daftar Akun Pelanggan
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Buat akun untuk memesan produk UMKM dan memantau status pengiriman secara langsung.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Nadia Pramesti"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Alamat Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@domain.id"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Nomor Telepon / WhatsApp
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <PasswordInput
              id="reg-password"
              label="Kata Sandi"
              value={password}
              onChange={setPassword}
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
              hint="Gunakan minimal 6 karakter kombinasi huruf dan angka."
            />

            <PasswordInput
              id="reg-confirm-password"
              label="Konfirmasi Kata Sandi"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Ulangi kata sandi"
              autoComplete="new-password"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Daftar Akun
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Masuk di sini
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
