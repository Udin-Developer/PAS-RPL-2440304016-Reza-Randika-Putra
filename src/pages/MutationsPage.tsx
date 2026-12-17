import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StockMutationType } from '../types';
import { formatDateTime, getRoleLabel } from '../utils/format';

const MUTATION_TYPES: ('Semua' | StockMutationType)[] = [
  'Semua',
  'MASUK',
  'KELUAR',
  'PENGEMBALIAN',
  'PENYESUAIAN',
];

function getMutationBadgeStyle(type: StockMutationType): string {
  switch (type) {
    case 'MASUK':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'KELUAR':
      return 'bg-red-50 text-red-700 border border-red-200';
    case 'PENGEMBALIAN':
      return 'bg-sky-50 text-sky-800 border border-sky-200';
    case 'PENYESUAIAN':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
  }
}

export function MutationsPage() {
  const { mutations } = useApp();
  const [typeFilter, setTypeFilter] = useState<'Semua' | StockMutationType>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMutations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mutations.filter((m) => {
      const matchesType = typeFilter === 'Semua' || m.type === typeFilter;
      const matchesQuery =
        !q ||
        m.productName.toLowerCase().includes(q) ||
        m.productSku.toLowerCase().includes(q) ||
        (m.orderCode && m.orderCode.toLowerCase().includes(q)) ||
        m.actorName.toLowerCase().includes(q) ||
        m.note.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [mutations, typeFilter, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Log Mutasi Stok
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Catatan audit pergerakan stok masuk, pengurangan pesanan, pengembalian pembatalan, dan
            penyesuaian opname.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari SKU, produk, kode pesanan..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {MUTATION_TYPES.map((type) => {
          const active = typeFilter === type;
          const count =
            type === 'Semua'
              ? mutations.length
              : mutations.filter((m) => m.type === type).length;

          return (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{type}</span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredMutations.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <ArrowLeftRight className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Belum ada catatan mutasi
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Log mutasi yang sesuai dengan filter akan ditampilkan di sini.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Waktu</th>
                  <th className="px-4 py-3 font-medium">Produk</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Tipe</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Perubahan</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                    Stok Sebelum &rarr; Sesudah
                  </th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Ref. Pesanan</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Aktor</th>
                  <th className="px-4 py-3 font-medium">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMutations.map((mut) => {
                  const deltaPrefix = mut.quantityChange > 0 ? '+' : '';
                  const deltaColor =
                    mut.quantityChange > 0
                      ? 'text-emerald-700'
                      : mut.quantityChange < 0
                        ? 'text-red-700'
                        : 'text-slate-600';

                  return (
                    <tr key={mut.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDateTime(mut.createdAt)}
                      </td>
                      <td className="px-4 py-3 min-w-[200px]">
                        <p className="font-medium text-slate-900 text-xs">{mut.productName}</p>
                        <p className="font-mono text-[11px] text-slate-400">{mut.productSku}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${getMutationBadgeStyle(
                            mut.type
                          )}`}
                        >
                          {mut.type}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono text-xs font-bold whitespace-nowrap tabular-nums ${deltaColor}`}
                      >
                        {deltaPrefix}
                        {mut.quantityChange}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                        {mut.stockBefore} &rarr;{' '}
                        <strong className="text-slate-900">{mut.stockAfter}</strong>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {mut.orderCode || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="text-xs font-medium text-slate-800">{mut.actorName}</p>
                        <p className="text-[11px] text-slate-400">{getRoleLabel(mut.actorRole)}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 min-w-[220px]">
                        {mut.note}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
