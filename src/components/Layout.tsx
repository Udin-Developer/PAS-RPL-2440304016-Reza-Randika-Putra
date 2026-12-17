import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ClipboardList,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppRoute, UserRole } from '../types';
import { getRoleLabel } from '../utils/format';

interface LayoutProps {
  currentRoute: AppRoute;
  navigate: (route: AppRoute) => void;
  onOpenCart: () => void;
  children: React.ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    route: '/laporan',
    label: 'Laporan Penjualan',
    icon: BarChart3,
    roles: ['pemilik'],
  },
  {
    route: '/katalog',
    label: 'Katalog Produk',
    icon: ShoppingBag,
    roles: ['pelanggan', 'petugas', 'pemilik'],
  },
  {
    route: '/pesanan',
    label: 'Riwayat Pesanan',
    icon: ClipboardList,
    roles: ['pelanggan', 'petugas', 'pemilik'],
  },
  {
    route: '/stok',
    label: 'Manajemen Stok',
    icon: Boxes,
    roles: ['petugas', 'pemilik'],
  },
  {
    route: '/mutasi',
    label: 'Log Mutasi Stok',
    icon: ArrowLeftRight,
    roles: ['petugas', 'pemilik'],
  },
  {
    route: '/pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    roles: ['petugas', 'pemilik'],
  },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  '/login': 'Masuk',
  '/register': 'Daftar',
  '/admin/login': 'Portal Petugas',
  '/katalog': 'Katalog Produk',
  '/pesanan': 'Riwayat Pesanan',
  '/stok': 'Manajemen Stok',
  '/mutasi': 'Log Mutasi Stok',
  '/laporan': 'Laporan Penjualan & Produk Populer',
  '/pengaturan': 'Pengaturan Sistem',
};

export function Layout({ currentRoute, navigate, onOpenCart, children }: LayoutProps) {
  const { currentUser, cart, products, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(currentUser.role));
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  const handleNavClick = (route: AppRoute) => {
    navigate(route);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    const wasStaff = currentUser.role === 'petugas';
    logout();
    navigate(wasStaff ? '/admin/login' : '/login');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
        <button
          type="button"
          onClick={() =>
            handleNavClick(
              currentUser.role === 'pemilik'
                ? '/laporan'
                : currentUser.role === 'petugas'
                  ? '/pesanan'
                  : '/katalog'
            )
          }
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Store className="w-4 h-4" />
          </span>
          <span className="font-display text-base font-bold tracking-tight text-slate-900">
            StokKu UMKM
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Tutup menu navigasi"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Menu utama">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = currentRoute === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNavClick(item.route)}
              className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>

              {item.route === '/stok' && lowStockCount > 0 && (
                <span className="font-mono text-xs font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded tabular-nums">
                  {lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="mb-3">
          <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.name}</p>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {getRoleLabel(currentUser.role)}
          </p>
          <p className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
            {currentUser.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar Akun
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                StokKu UMKM
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-semibold text-slate-900 truncate">
                {ROUTE_TITLES[currentRoute]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Keranjang</span>
              <span className="font-mono text-xs font-semibold bg-emerald-600 text-white px-1.5 py-0.5 rounded tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
