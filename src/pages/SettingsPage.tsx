import React, { useState } from 'react';
import { Database, RotateCcw, ShieldCheck } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import { getRoleLabel } from '../utils/format';

export function SettingsPage() {
  const { currentUser, users, products, orders, mutations, resetLocalData } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!currentUser) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Pengaturan Sistem
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Informasi profil sesi aktif dan pengelolaan penyimpanan data lokal browser.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h3 className="font-display text-base font-bold text-slate-900">Profil Akses Aktif</h3>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Nama Pengguna</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">{currentUser.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Peran Akses</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {getRoleLabel(currentUser.role)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Alamat Email</dt>
            <dd className="mt-0.5 font-mono text-slate-800">{currentUser.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Nomor Telepon</dt>
            <dd className="mt-0.5 font-mono text-slate-800">{currentUser.phone}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Database className="w-5 h-5 text-slate-600" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Penyimpanan Lokal (localStorage)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh data produk, pesanan, mutasi stok, dan akun tersimpan secara persisten di
              perangkat lokal ini.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Produk</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {products.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Transaksi</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {orders.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Log Mutasi</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {mutations.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs text-slate-500">Akun Terdaftar</p>
            <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {users.length}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Reset Data Penyimpanan Lokal
            </h4>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Mengembalikan seluruh katalog produk, stok, transaksi historis, log mutasi, dan akun
              awal ke kondisi standar awal.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Data Lokal
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Reset Data Penyimpanan Lokal?"
        description="Tindakan ini akan menghapus seluruh perubahan produk, pesanan baru, mutasi stok, serta akun pelanggan tambahan, lalu mengembalikan data ke kondisi awal sistem."
        confirmLabel="Ya, Reset Sekarang"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={() => {
          resetLocalData();
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
