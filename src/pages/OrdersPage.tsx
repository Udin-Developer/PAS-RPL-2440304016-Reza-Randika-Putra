import React, { useMemo, useState } from 'react';
import { ClipboardList, Eye, Search } from 'lucide-react';
import { OrderDetailModal } from '../components/OrderDetailModal';
import { useApp } from '../context/AppContext';
import { OrderStatus } from '../types';
import { formatDateTime, formatRupiah, getOrderStatusStyle } from '../utils/format';

const STATUS_FILTERS: ('Semua' | OrderStatus)[] = [
  'Semua',
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Diproses',
  'Selesai',
  'Dibatalkan',
];

export function OrdersPage() {
  const { currentUser, orders } = useApp();
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const scopedOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'pelanggan') {
      return orders.filter((o) => o.customerId === currentUser.id);
    }
    return orders;
  }, [currentUser, orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedOrders.filter((order) => {
      const matchesStatus = statusFilter === 'Semua' || order.status === statusFilter;
      const matchesQuery =
        !q ||
        order.orderCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.paymentReference.toLowerCase().includes(q) ||
        order.items.some((i) => i.productName.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [scopedOrders, statusFilter, searchQuery]);

  const selectedOrder = useMemo(
    () => scopedOrders.find((o) => o.id === selectedOrderId) ?? null,
    [scopedOrders, selectedOrderId]
  );

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            {currentUser.role === 'pelanggan' ? 'Pesanan Saya' : 'Daftar Pesanan & Transaksi'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {currentUser.role === 'pelanggan'
              ? 'Pantau status pembayaran, pengiriman, dan riwayat lengkap transaksi Anda.'
              : 'Kelola verifikasi pembayaran, proses pengemasan, penyelesaian, dan pembatalan pesanan.'}
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode pesanan, pelanggan, produk..."
            aria-label="Cari riwayat pesanan"
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((status) => {
          const active = statusFilter === status;
          const count =
            status === 'Semua'
              ? scopedOrders.length
              : scopedOrders.filter((o) => o.status === status).length;

          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{status}</span>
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

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Belum ada transaksi yang sesuai
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Transaksi yang cocok dengan filter status dan pencarian akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Kode Pesanan</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Tanggal</th>
                  {currentUser.role !== 'pelanggan' && (
                    <th className="px-4 py-3 font-medium whitespace-nowrap">Pelanggan</th>
                  )}
                  <th className="px-4 py-3 font-medium">Ringkasan Item</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Pembayaran</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Total</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  const firstItem = order.items[0];
                  const extraCount = order.items.length - 1;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {order.orderCode}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        {formatDateTime(order.createdAt)}
                      </td>
                      {currentUser.role !== 'pelanggan' && (
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <p className="font-medium text-slate-900 text-xs">{order.customerName}</p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {order.customerPhone}
                          </p>
                        </td>
                      )}
                      <td className="px-4 py-3.5 min-w-[200px]">
                        <p className="text-xs font-medium text-slate-800 truncate max-w-[240px]">
                          {firstItem?.productName}
                          {extraCount > 0 ? ` +${extraCount} lainnya` : ''}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                          {totalUnits} unit
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-xs font-medium text-slate-800">{order.paymentMethod}</p>
                        <p className="font-mono text-[11px] text-slate-400 truncate max-w-[140px]">
                          {order.paymentReference || 'Menunggu bukti'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
}
