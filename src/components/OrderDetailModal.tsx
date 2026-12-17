import React, { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  PackageCheck,
  Phone,
  Send,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order, OrderStatus } from '../types';
import {
  formatDateTime,
  formatRupiah,
  getOrderStatusStyle,
  getRoleLabel,
} from '../utils/format';
import { ConfirmModal } from './ConfirmModal';

interface OrderDetailModalProps {
  order: Order | null;
  onClose: () => void;
}

export function OrderDetailModal({ order, onClose }: OrderDetailModalProps) {
  const { currentUser, submitPaymentConfirmation, transitionOrderStatus } = useApp();
  const [paymentRefInput, setPaymentRefInput] = useState('');
  const [paymentNoteInput, setPaymentNoteInput] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  if (!order || !currentUser) return null;

  const isStaffOrOwner = currentUser.role === 'petugas' || currentUser.role === 'pemilik';
  const isOwnerOfOrder = order.customerId === currentUser.id;
  const isFinal = order.status === 'Selesai' || order.status === 'Dibatalkan';

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitPaymentConfirmation(order.id, paymentRefInput, paymentNoteInput);
    if (res.ok) {
      setPaymentRefInput('');
      setPaymentNoteInput('');
    }
  };

  const handleTransition = (nextStatus: OrderStatus) => {
    const res = transitionOrderStatus(order.id, nextStatus, statusNote);
    if (res.ok) {
      setStatusNote('');
    }
  };

  const handleConfirmCancel = () => {
    transitionOrderStatus(order.id, 'Dibatalkan', statusNote || 'Pesanan dibatalkan.');
    setStatusNote('');
    setCancelConfirmOpen(false);
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-detail-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
      >
        <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
            <div className="min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h2
                  id="order-detail-title"
                  className="font-mono text-lg font-bold text-slate-900"
                >
                  {order.orderCode}
                </h2>
                <span
                  className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusStyle(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Dibuat pada {formatDateTime(order.createdAt)} · Diperbarui{' '}
                {formatDateTime(order.updatedAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail pesanan"
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">Data Penerima</h3>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                  {order.customerName}
                </p>
                <p className="text-xs text-slate-600 font-mono flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {order.customerPhone}
                </p>
                <p className="text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>{order.shippingAddress}</span>
                </p>
                {order.customerNote && (
                  <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                    Catatan: {order.customerNote}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">Pembayaran</h3>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                  {order.paymentMethod}
                </p>
                <div className="text-xs text-slate-600">
                  <span className="text-slate-500">Nomor Referensi / Bukti: </span>
                  <span className="font-mono font-medium text-slate-900">
                    {order.paymentReference || 'Belum dikirim'}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Total Tagihan</span>
                  <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                    {formatRupiah(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">Rincian Item Pesanan</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Produk</th>
                      <th className="px-4 py-2.5 font-medium text-right">Harga</th>
                      <th className="px-4 py-2.5 font-medium text-right">Qty</th>
                      <th className="px-4 py-2.5 font-medium text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {order.items.map((item) => (
                      <tr key={item.productId}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{item.productName}</p>
                          <p className="font-mono text-xs text-slate-400">{item.sku}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {formatRupiah(item.price)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-slate-800 tabular-nums">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatRupiah(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {order.status === 'Menunggu Pembayaran' && (isOwnerOfOrder || isStaffOrOwner) && (
              <form
                onSubmit={handlePaymentSubmit}
                className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 space-y-3"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Kirim Konfirmasi Pembayaran
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Masukkan nomor referensi transfer, ID transaksi QRIS, atau keterangan bukti
                    pembayaran agar pesanan dapat segera diverifikasi petugas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pay-ref-input"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Nomor Referensi / Bukti Bayar *
                    </label>
                    <input
                      id="pay-ref-input"
                      type="text"
                      value={paymentRefInput}
                      onChange={(e) => setPaymentRefInput(e.target.value)}
                      placeholder="Contoh: TRF-BCA-20261217-4490"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pay-note-input"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Catatan Tambahan (Opsional)
                    </label>
                    <input
                      id="pay-note-input"
                      type="text"
                      value={paymentNoteInput}
                      onChange={(e) => setPaymentNoteInput(e.target.value)}
                      placeholder="Nama pengirim / bank asal"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Kirim Konfirmasi Bayar
                  </button>
                </div>
              </form>
            )}

            {!isFinal && (isStaffOrOwner || isOwnerOfOrder) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">Tindakan Status Pesanan</h3>
                  <span className="text-xs text-slate-500">
                    Status saat ini: <strong className="text-slate-800">{order.status}</strong>
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="status-action-note"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Catatan Perubahan Status (Tercatat di Timeline)
                  </label>
                  <input
                    id="status-action-note"
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Contoh: Dana masuk rekening BCA / Nomor resi pengiriman"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {isStaffOrOwner && order.status === 'Menunggu Verifikasi' && (
                    <button
                      type="button"
                      onClick={() => handleTransition('Diproses')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Verifikasi Pembayaran & Proses
                    </button>
                  )}

                  {isStaffOrOwner && order.status === 'Diproses' && (
                    <button
                      type="button"
                      onClick={() => handleTransition('Selesai')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <PackageCheck className="w-4 h-4" />
                      Selesaikan Pesanan
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setCancelConfirmOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Batalkan Pesanan (Kembalikan Stok)
                  </button>
                </div>
              </div>
            )}

            {isFinal && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Pesanan berstatus <strong>{order.status}</strong> bersifat final dan tidak dapat
                diubah kembali.
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-slate-500 mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Timeline Perubahan Status
              </h3>
              <ol className="relative border-l border-slate-200 ml-2.5 space-y-4">
                {order.timeline.map((entry) => (
                  <li key={entry.id} className="pl-5 relative">
                    <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-emerald-600 ring-4 ring-white" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${getOrderStatusStyle(
                          entry.status
                        )}`}
                      >
                        {entry.status}
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-800">{entry.note}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Oleh {entry.actorName} · {getRoleLabel(entry.actorRole)}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={cancelConfirmOpen}
        title={`Batalkan Pesanan ${order.orderCode}?`}
        description="Status pesanan akan berubah menjadi Dibatalkan (final) dan seluruh stok produk pada pesanan ini akan dikembalikan otomatis ke inventaris beserta catatan mutasi PENGEMBALIAN."
        confirmLabel="Ya, Batalkan Pesanan"
        cancelLabel="Kembali"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </>
  );
}
