import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Download,
  Package,
  ReceiptText,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { OrderStatus } from '../types';
import {
  exportOrdersToCsv,
  formatDateShort,
  formatRupiah,
  getOrderStatusStyle,
} from '../utils/format';

const STATUS_OPTIONS: ('Semua' | OrderStatus)[] = [
  'Semua',
  'Selesai',
  'Diproses',
  'Menunggu Verifikasi',
  'Menunggu Pembayaran',
  'Dibatalkan',
];

interface ProductStat {
  productId: string;
  sku: string;
  name: string;
  shortName: string;
  unitsSold: number;
  revenue: number;
}

export function ReportsPage() {
  const { orders, products, showToast } = useApp();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | OrderStatus>('Semua');

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const orderDay = order.createdAt.slice(0, 10);
      if (startDate && orderDay < startDate) return false;
      if (endDate && orderDay > endDate) return false;
      if (statusFilter !== 'Semua' && order.status !== statusFilter) return false;
      return true;
    });
  }, [orders, startDate, endDate, statusFilter]);

  const metrics = useMemo(() => {
    const completedOrders = filteredOrders.filter((o) => o.status === 'Selesai');
    const totalRevenueCompleted = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalTransactions = filteredOrders.length;

    const activeSalesOrders = filteredOrders.filter((o) => o.status !== 'Dibatalkan');
    const totalItemsSold = activeSalesOrders.reduce(
      (sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );

    const outOfStockCount = products.filter((p) => p.stock <= 0).length;
    const lowStockOnlyCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;

    return {
      totalRevenueCompleted,
      completedCount: completedOrders.length,
      totalTransactions,
      totalItemsSold,
      lowAndEmptyCount: outOfStockCount + lowStockOnlyCount,
      outOfStockCount,
      lowStockOnlyCount,
    };
  }, [filteredOrders, products]);

  const topProducts = useMemo<ProductStat[]>(() => {
    const map = new Map<string, ProductStat>();

    for (const order of filteredOrders) {
      if (order.status === 'Dibatalkan') continue;
      for (const item of order.items) {
        const existing = map.get(item.productId);
        if (existing) {
          existing.unitsSold += item.quantity;
          existing.revenue += item.subtotal;
        } else {
          const shortName =
            item.productName.length > 18
              ? `${item.productName.slice(0, 17)}…`
              : item.productName;
          map.set(item.productId, {
            productId: item.productId,
            sku: item.sku,
            name: item.productName,
            shortName,
            unitsSold: item.quantity,
            revenue: item.subtotal,
          });
        }
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredOrders]);

  const handleExportCsv = () => {
    if (filteredOrders.length === 0) {
      showToast('warning', 'Tidak Ada Data', 'Tidak ada transaksi yang dapat diekspor pada filter ini.');
      return;
    }
    exportOrdersToCsv(filteredOrders);
    showToast(
      'success',
      'CSV Berhasil Diunduh',
      `${filteredOrders.length} baris transaksi diekspor dengan format UTF-8 BOM.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Laporan Penjualan & Produk Populer
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ringkasan omzet, volume transaksi, kesehatan stok, serta peringkat produk UMKM terlaris.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Ekspor CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
          <div>
            <label htmlFor="rep-start" className="block text-xs font-medium text-slate-600 mb-1">
              Dari Tanggal
            </label>
            <input
              id="rep-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label htmlFor="rep-end" className="block text-xs font-medium text-slate-600 mb-1">
              Sampai Tanggal
            </label>
            <input
              id="rep-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label htmlFor="rep-status" className="block text-xs font-medium text-slate-600 mb-1">
              Status Pesanan
            </label>
            <select
              id="rep-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'Semua' | OrderStatus)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'Semua' ? 'Semua Status' : status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
                setStatusFilter('Semua');
              }}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Omzet (Selesai)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatRupiah(metrics.totalRevenueCompleted)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Dari {metrics.completedCount} pesanan selesai
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Transaksi</span>
            <ReceiptText className="w-4 h-4 text-slate-500" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalTransactions}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sesuai rentang & filter aktif</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Item Terjual</span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.totalItemsSold}{' '}
            <span className="font-sans text-sm font-normal text-slate-500">unit</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Tidak termasuk pesanan dibatalkan</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Produk Stok Menipis / Habis</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {metrics.lowAndEmptyCount}{' '}
            <span className="font-sans text-sm font-normal text-slate-500">produk</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {metrics.lowStockOnlyCount} menipis (&le;5) · {metrics.outOfStockCount} habis
          </p>
        </div>
      </div>

      {/* Popular Products Chart + Top 5 List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Grafik Produk Terlaris (Unit Terjual)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan volume penjualan 5 produk UMKM dengan permintaan tertinggi.
              </p>
            </div>
            <BarChart3 className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          {topProducts.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-sm text-slate-500">
              Belum ada data penjualan produk pada periode ini.
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topProducts}
                  margin={{ top: 12, right: 16, left: 0, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="shortName"
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={{ stroke: '#cbd5e1' }}
                    tickLine={false}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const item = payload[0].payload as ProductStat;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 shadow-md text-xs">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="font-mono text-slate-500 mt-0.5">{item.sku}</p>
                          <div className="mt-2 pt-2 border-t border-slate-100 space-y-1 font-mono tabular-nums">
                            <p className="text-emerald-700 font-semibold">
                              Terjual: {item.unitsSold} unit
                            </p>
                            <p className="text-slate-700">Omzet: {formatRupiah(item.revenue)}</p>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="unitsSold"
                    fill="#059669"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Peringkat Top 5 Produk Terlaris
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Diurutkan berdasarkan total unit terjual dan kontribusi omzet.
            </p>
          </div>

          {topProducts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
              Belum ada peringkat produk.
            </div>
          ) : (
            <ol className="divide-y divide-slate-100 flex-1">
              {topProducts.map((item, idx) => (
                <li
                  key={item.productId}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                        idx === 0
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                      <p className="font-mono text-xs text-slate-400">{item.sku}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {item.unitsSold} unit
                    </p>
                    <p className="font-mono text-xs text-emerald-700 tabular-nums">
                      {formatRupiah(item.revenue)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      {/* Filtered Transactions Summary */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Rincian Transaksi Terfilter
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan {filteredOrders.length} transaksi yang akan disertakan dalam ekspor CSV.
            </p>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Tidak ada transaksi dalam rentang filter yang dipilih.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Kode</th>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Pelanggan</th>
                  <th className="px-4 py-3 font-medium">Metode Bayar</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {order.orderCode}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDateShort(order.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-800 whitespace-nowrap">
                      {order.customerName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                      {order.paymentMethod}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatRupiah(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
