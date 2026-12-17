import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Product, ProductCategory } from '../types';
import { formatDateShort, formatRupiah, getStockBadgeInfo } from '../utils/format';

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Minuman',
  'Pangan & Herbal',
  'Makanan Ringan',
  'Bumbu & Sambal',
  'Kerajinan & Tekstil',
];

type StockFilter = 'Semua' | 'Tersedia' | 'Menipis' | 'Habis';

export function InventoryPage() {
  const { products, createProduct, updateProduct, addIncomingStock, adjustStock } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('Semua');

  // Product Add/Edit Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formSku, setFormSku] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Minuman');
  const [formUnit, setFormUnit] = useState('Pouch');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('0');
  const [formDescription, setFormDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Stock Action Modal (Incoming / Adjustment)
  const [stockModalType, setStockModalType] = useState<'incoming' | 'adjust' | null>(null);
  const [targetProduct, setTargetProduct] = useState<Product | null>(null);
  const [stockAmountInput, setStockAmountInput] = useState('');
  const [stockNoteInput, setStockNoteInput] = useState('');
  const [stockModalError, setStockModalError] = useState('');

  const lowStockProducts = useMemo(() => products.filter((p) => p.stock <= 5), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchesStock =
        stockFilter === 'Semua' ||
        (stockFilter === 'Habis' && p.stock <= 0) ||
        (stockFilter === 'Menipis' && p.stock > 0 && p.stock <= 5) ||
        (stockFilter === 'Tersedia' && p.stock > 5);
      return matchesQuery && matchesStock;
    });
  }, [products, searchQuery, stockFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormSku('');
    setFormName('');
    setFormCategory('Minuman');
    setFormUnit('Pouch');
    setFormPrice('');
    setFormStock('10');
    setFormDescription('');
    setFormError('');
    setProductModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormSku(product.sku);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormUnit(product.unit);
    setFormPrice(String(product.price));
    setFormStock(String(product.stock));
    setFormDescription(product.description);
    setFormError('');
    setProductModalOpen(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedPrice = Number(formPrice);
    const parsedStock = Number(formStock);

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Harga produk harus lebih besar dari Rp 0.');
      return;
    }

    if (editingProduct) {
      const res = updateProduct(editingProduct.id, {
        sku: formSku,
        name: formName,
        category: formCategory,
        unit: formUnit,
        price: parsedPrice,
        description: formDescription,
      });
      if (!res.ok) {
        setFormError(res.error || 'Gagal memperbarui produk.');
        return;
      }
      setProductModalOpen(false);
    } else {
      if (!Number.isInteger(parsedStock) || parsedStock < 0) {
        setFormError('Stok awal tidak boleh negatif (< 0).');
        return;
      }
      const res = createProduct({
        sku: formSku,
        name: formName,
        category: formCategory,
        unit: formUnit,
        price: parsedPrice,
        stock: parsedStock,
        description: formDescription,
      });
      if (!res.ok) {
        setFormError(res.error || 'Gagal menambahkan produk.');
        return;
      }
      setProductModalOpen(false);
    }
  };

  const openStockModal = (type: 'incoming' | 'adjust', product: Product) => {
    setStockModalType(type);
    setTargetProduct(product);
    setStockAmountInput(type === 'incoming' ? '10' : String(product.stock));
    setStockNoteInput('');
    setStockModalError('');
  };

  const handleStockActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProduct || !stockModalType) return;
    setStockModalError('');

    const parsed = Number(stockAmountInput);
    if (!Number.isInteger(parsed)) {
      setStockModalError('Masukkan bilangan bulat yang valid.');
      return;
    }

    if (stockModalType === 'incoming') {
      if (parsed <= 0) {
        setStockModalError('Jumlah stok masuk harus lebih dari 0.');
        return;
      }
      const res = addIncomingStock(targetProduct.id, parsed, stockNoteInput);
      if (!res.ok) {
        setStockModalError(res.error || 'Gagal mencatat stok masuk.');
        return;
      }
      setStockModalType(null);
      setTargetProduct(null);
    } else {
      if (parsed < 0) {
        setStockModalError('Stok hasil penyesuaian tidak boleh bernilai negatif (< 0).');
        return;
      }
      const res = adjustStock(targetProduct.id, parsed, stockNoteInput);
      if (!res.ok) {
        setStockModalError(res.error || 'Gagal menyesuaikan stok.');
        return;
      }
      setStockModalType(null);
      setTargetProduct(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Manajemen Stok & Produk
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Kelola katalog produk, catat penerimaan stok masuk, dan lakukan penyesuaian opname.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Produk
        </button>
      </div>

      {lowStockProducts.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-amber-950">
              Peringatan Persediaan: {lowStockProducts.length} produk memiliki stok menipis atau
              habis (&le; 5 unit)
            </p>
            <p className="mt-1 text-xs text-amber-900/90 leading-relaxed">
              {lowStockProducts
                .map((p) => `${p.name} (${p.stock} ${p.unit})`)
                .join(' · ')}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(['Semua', 'Tersedia', 'Menipis', 'Habis'] as StockFilter[]).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStockFilter(filter)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                stockFilter === filter
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari SKU atau nama produk..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium whitespace-nowrap">SKU</th>
                <th className="px-4 py-3 font-medium">Produk & Kategori</th>
                <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Harga Satuan</th>
                <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Stok Saat Ini</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Status</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Diperbarui</th>
                <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((product) => {
                const badge = getStockBadgeInfo(product.stock);
                return (
                  <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                      {product.sku}
                    </td>
                    <td className="px-4 py-3.5 min-w-[220px]">
                      <p className="font-semibold text-slate-900 text-sm">{product.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{product.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-slate-900 whitespace-nowrap tabular-nums">
                      {product.stock}{' '}
                      <span className="font-sans text-xs font-normal text-slate-500">
                        {product.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                      {formatDateShort(product.updatedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openStockModal('incoming', product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors"
                        >
                          <ArrowDownToLine className="w-3.5 h-3.5" />
                          Stok Masuk
                        </button>
                        <button
                          type="button"
                          onClick={() => openStockModal('adjust', product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          Sesuaikan
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-100 p-1.5 text-slate-600 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 id="product-modal-title" className="font-display text-base font-bold text-slate-900">
                {editingProduct ? 'Edit Detail Produk' : 'Tambah Produk UMKM Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Tutup modal produk"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-6 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="p-sku" className="block text-xs font-medium text-slate-700 mb-1">
                    Kode SKU *
                  </label>
                  <input
                    id="p-sku"
                    type="text"
                    required
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="SKU-XX10"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div>
                  <label htmlFor="p-cat" className="block text-xs font-medium text-slate-700 mb-1">
                    Kategori *
                  </label>
                  <select
                    id="p-cat"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="p-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Nama Produk *
                </label>
                <input
                  id="p-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Abon Sapi Boyolali 150g"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="p-price" className="block text-xs font-medium text-slate-700 mb-1">
                    Harga (Rp) *
                  </label>
                  <input
                    id="p-price"
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="50000"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div>
                  <label htmlFor="p-unit" className="block text-xs font-medium text-slate-700 mb-1">
                    Satuan *
                  </label>
                  <input
                    id="p-unit"
                    type="text"
                    required
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="Pouch / Botol"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                {!editingProduct && (
                  <div>
                    <label
                      htmlFor="p-stock"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Stok Awal *
                    </label>
                    <input
                      id="p-stock"
                      type="number"
                      required
                      value={formStock}
                      onChange={(e) => setFormStock(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="p-desc" className="block text-xs font-medium text-slate-700 mb-1">
                  Deskripsi Produk
                </label>
                <textarea
                  id="p-desc"
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ringkasan bahan, asal UMKM, atau keunggulan kemasan..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  {editingProduct ? 'Simpan Perubahan' : 'Tambahkan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Incoming / Adjustment Modal */}
      {stockModalType && targetProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stock-action-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 id="stock-action-title" className="font-display text-base font-bold text-slate-900">
                  {stockModalType === 'incoming' ? 'Tambah Stok Masuk' : 'Penyesuaian Stok (Opname)'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {targetProduct.name} ({targetProduct.sku})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStockModalType(null);
                  setTargetProduct(null);
                }}
                aria-label="Tutup modal stok"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStockActionSubmit} className="p-6 space-y-4">
              {stockModalError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                >
                  {stockModalError}
                </div>
              )}

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-600">Stok Tercatat Saat Ini</span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {targetProduct.stock} {targetProduct.unit}
                </span>
              </div>

              <div>
                <label
                  htmlFor="stock-qty-input"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {stockModalType === 'incoming'
                    ? `Jumlah Unit Masuk (${targetProduct.unit}) *`
                    : `Jumlah Stok Aktual Baru (${targetProduct.unit}) *`}
                </label>
                <input
                  id="stock-qty-input"
                  type="number"
                  required
                  value={stockAmountInput}
                  onChange={(e) => setStockAmountInput(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="stock-note-input"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Keterangan / Sumber Mutasi
                </label>
                <input
                  id="stock-note-input"
                  type="text"
                  value={stockNoteInput}
                  onChange={(e) => setStockNoteInput(e.target.value)}
                  placeholder={
                    stockModalType === 'incoming'
                      ? 'Contoh: Restok batch pemasok lokal'
                      : 'Contoh: Hasil stock opname mingguan'
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStockModalType(null);
                    setTargetProduct(null);
                  }}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  Simpan Mutasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
