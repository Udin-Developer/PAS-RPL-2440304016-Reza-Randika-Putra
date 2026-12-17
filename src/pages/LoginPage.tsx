import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Box, Shield, Store } from 'lucide-react';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal';
import { PasswordInput } from '../components/PasswordInput';
import { useApp } from '../context/AppContext';
import { AppRoute } from '../types';

interface LoginPageProps {
  navigate: (route: AppRoute) => void;
}

export function LoginPage({ navigate }: LoginPageProps) {
  const { loginMainPortal } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const result = loginMainPortal(email, password);
    if (!result.ok || !result.data) {
      setError(result.error || 'Gagal masuk ke sistem.');
      return;
    }

    if (result.data.role === 'pemilik') {
      navigate('/laporan');
    } else {
      navigate('/katalog');
    }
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

          <div className="flex items-center gap-6 text-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium transition-colors whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              Portal Admin Petugas
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <section className="lg:col-span-6 bg-slate-900 text-slate-100 p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-400">
                Sistem Manajemen Pesanan & Stok
              </p>
              <h1
                className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug"
                style={{ textWrap: 'balance' }}
              >
                Kendali pesanan dan persediaan UMKM dalam satu ruang kerja terpadu.
              </h1>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed">
                Dirancang untuk mendukung transaksi pelanggan, pemantauan stok otomatis, serta
                pelaporan kinerja penjualan bagi pemilik usaha secara akurat dan transparan.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-800 space-y-4">
              <div className="flex items-start gap-3">
                <Box className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-semibold text-white">Sinkronisasi Stok Otomatis</h2>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    Setiap pesanan baru langsung mengurangi stok dan mencatat mutasi keluar secara
                    otomatis, serta mengembalikannya jika dibatalkan.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="border-t border-slate-800 pt-3">
                  <p className="font-mono text-xs text-slate-400">Portal Pelanggan</p>
                  <p className="text-sm font-medium text-slate-200 mt-0.5">
                    Katalog, Pesanan & Konfirmasi Bayar
                  </p>
                </div>
                <div className="border-t border-slate-800 pt-3">
                  <p className="font-mono text-xs text-slate-400">Portal Pemilik</p>
                  <p className="text-sm font-medium text-slate-200 mt-0.5">
                    Laporan Penjualan & Analitik Produk
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
            <div className="max-w-sm w-full mx-auto">
              <h2 className="font-display text-2xl font-bold text-slate-900">Masuk ke Akun</h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Gunakan akun Pelanggan atau Pemilik Usaha Anda untuk melanjutkan.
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
                    htmlFor="login-email"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@domain.id"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <PasswordInput
                  id="login-password"
                  label="Kata Sandi"
                  value={password}
                  onChange={setPassword}
                  placeholder="Masukkan kata sandi Anda"
                  autoComplete="current-password"
                />

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                >
                  Masuk
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-100 text-center text-sm text-slate-600">
                Belum memiliki akun pelanggan?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  Daftar sekarang
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} StokKu UMKM · Sistem Manajemen Pesanan & Stok Usaha
      </footer>

      <ForgotPasswordModal
        open={forgotOpen}
        portal="main"
        onClose={() => setForgotOpen(false)}
        onSuccess={(updatedEmail) => {
          setEmail(updatedEmail);
          setPassword('');
        }}
      />
    </div>
  );
}
