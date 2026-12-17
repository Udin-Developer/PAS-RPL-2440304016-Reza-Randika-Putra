import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  navigate: (route: AppRoute) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['Transfer Bank', 'QRIS', 'Tunai/COD'];

export function CartDrawer({ open, onClose, navigate }: CartDrawerProps) {
  const {
    currentUser,
    products,
    cart,
    updateCartQuantity,
    removeFromCart,
    createOrder,
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');
  const [paymentReference, setPaymentReference] = useState('');

  useEffect(() => {
    if (open && currentUser) {
      setCustomerName((prev) => prev || currentUser.name);
      setCustomerPhone((prev) => prev || currentUser.phone);
    }
  }, [open, currentUser]);

  if (!open) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
        subtotal: product.price * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalAmount = detailedItems.reduce((sum, item) => sum + item.subtotal, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const result = createOrder({
      customerName,
      customerPhone,
      shippingAddress,
      customerNote,
      paymentMethod,
      paymentReference,
    });

    if (result.ok) {
      setShippingAddress('');
      setCustomerNote('');
      setPaymentReference('');
      onClose();
      navigate('/pesanan');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja dan Checkout"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-[1px]" onClick={onClose} />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl border-l border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Keranjang Belanja</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {detailedItems.length} jenis produk dipilih
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {detailedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Keranjang masih kosong
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 max-w-xs">
              Pilih produk UMKM dari katalog terlebih dahulu untuk membuat pesanan baru.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/katalog');
              }}
              className="mt-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              Lihat Katalog Produk
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-500">Daftar Produk</h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {detailedItems.map(({ product, quantity, subtotal }) => (
                    <div key={product.id} className="p-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-0.5 tabular-nums">
                          {formatRupiah(product.price)} / {product.unit} · Sisa stok: {product.stock}
                        </p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => {
                                if (quantity <= 1) {
                                  removeFromCart(product.id);
                                } else {
                                  updateCartQuantity(product.id, quantity - 1);
                                }
                              }}
                              aria-label={`Kurangi jumlah ${product.name}`}
                              className="p-1.5 text-slate-600 hover:text-slate-900"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(product.id, quantity + 1)}
                              aria-label={`Tambah jumlah ${product.name}`}
                              className="p-1.5 text-slate-600 hover:text-slate-900"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Hapus ${product.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatRupiah(subtotal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500">
                  Informasi Pengiriman & Pembayaran
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="co-name"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Nama Penerima *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap penerima"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Nomor Telepon *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-address"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Alamat Pengiriman Lengkap *
                  </label>
                  <textarea
                    id="co-address"
                    rows={2}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, kecamatan, kota/kabupaten"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    Metode Pembayaran *
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          paymentMethod === method
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-ref"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Nomor Referensi / Bukti Bayar (Opsional)
                  </label>
                  <input
                    id="co-ref"
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Contoh: TRF-BCA-20261217-0192"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Jika diisi sekarang, pesanan langsung masuk tahap Menunggu Verifikasi. Kosongkan
                    jika ingin membayar nanti.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="co-note"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Catatan Pesanan (Opsional)
                  </label>
                  <input
                    id="co-note"
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Permintaan pengemasan atau jam pengiriman"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">Total Pembayaran</span>
                <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Buat Pesanan Sekarang
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
