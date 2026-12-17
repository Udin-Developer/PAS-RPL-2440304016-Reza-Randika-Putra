import React, { useMemo, useState } from 'react';
import { PackageX, Search, ShoppingCart } from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { useApp } from '../context/AppContext';
import { ProductCategory } from '../types';
import { formatRupiah, getStockBadgeInfo } from '../utils/format';

interface CatalogPageProps {
  onOpenCart: () => void;
}

const CATEGORIES: ('Semua' | ProductCategory)[] = [
  'Semua',
  'Minuman',
  'Pangan & Herbal',
  'Makanan Ringan',
  'Bumbu & Sambal',
  'Kerajinan & Tekstil',
];

export function CatalogPage({ onOpenCart }: CatalogPageProps) {
  const { products, cart, addToCart } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, searchQuery, selectedCategory]);

  const getQtyInCart = (productId: string) =>
    cart.find((item) => item.productId === productId)?.quantity ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Katalog Produk UMKM
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Jelajahi produk pilihan pengrajin dan produsen lokal. Stok diperbarui otomatis saat
            pesanan diproses.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk atau SKU..."
            aria-label="Cari produk berdasarkan nama atau SKU"
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <PackageX className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-base font-semibold text-slate-900">
            Produk tidak ditemukan
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Tidak ada produk yang cocok dengan kata kunci atau kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Semua');
            }}
            className="mt-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const stockBadge = getStockBadgeInfo(product.stock);
            const inCart = getQtyInCart(product.id);
            const isOutOfStock = product.stock <= 0;

            return (
              <article
                key={product.id}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden transition-colors hover:border-slate-300"
              >
                <ProductImage product={product} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 truncate">
                      <span className="font-mono text-slate-600">{product.sku}</span>
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span>{product.category}</span>
                    </p>
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${stockBadge.className}`}
                    >
                      {stockBadge.label}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-slate-900 leading-snug">
                    {product.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2 flex-1">
                    {product.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatRupiah(product.price)}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        Stok: {product.stock} {product.unit}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {inCart > 0 && (
                        <button
                          type="button"
                          onClick={onOpenCart}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 font-mono text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors tabular-nums"
                          title="Lihat di keranjang"
                        >
                          {inCart} di keranjang
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => addToCart(product.id, 1)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isOutOfStock
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        {isOutOfStock ? 'Stok Habis' : 'Tambah'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
