import React, { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CatalogPage } from './pages/CatalogPage';
import { InventoryPage } from './pages/InventoryPage';
import { LoginPage } from './pages/LoginPage';
import { MutationsPage } from './pages/MutationsPage';
import { OrdersPage } from './pages/OrdersPage';
import { RegisterPage } from './pages/RegisterPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AppRoute, UserRole } from './types';

const VALID_ROUTES: AppRoute[] = [
  '/login',
  '/register',
  '/admin/login',
  '/katalog',
  '/pesanan',
  '/stok',
  '/mutasi',
  '/laporan',
  '/pengaturan',
];

const PUBLIC_ROUTES: AppRoute[] = ['/login', '/register', '/admin/login'];
const STAFF_OWNER_ROUTES: AppRoute[] = ['/stok', '/mutasi', '/pengaturan'];

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/login';
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  if (VALID_ROUTES.includes(normalized as AppRoute)) {
    return normalized as AppRoute;
  }
  return '/login';
}

function getDefaultHomeForRole(role: UserRole): AppRoute {
  if (role === 'pemilik') return '/laporan';
  if (role === 'petugas') return '/pesanan';
  return '/katalog';
}

function AppRouter() {
  const { currentUser, showToast } = useApp();
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [cartOpen, setCartOpen] = useState(false);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = `#${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Strict RBAC route protection
  useEffect(() => {
    if (!currentUser) {
      if (!PUBLIC_ROUTES.includes(route)) {
        navigate('/login');
      }
      return;
    }

    if (PUBLIC_ROUTES.includes(route)) {
      navigate(getDefaultHomeForRole(currentUser.role));
      return;
    }

    if (
      currentUser.role === 'pelanggan' &&
      (STAFF_OWNER_ROUTES.includes(route) || route === '/laporan')
    ) {
      showToast(
        'error',
        'Akses Ditolak',
        'Akses Ditolak: Khusus Petugas/Pemilik Usaha'
      );
      navigate('/katalog');
      return;
    }

    if (currentUser.role === 'petugas' && route === '/laporan') {
      showToast(
        'error',
        'Akses Ditolak',
        'Laporan Penjualan hanya dapat diakses oleh Pemilik Usaha.'
      );
      navigate('/pesanan');
    }
  }, [currentUser, route, navigate, showToast]);

  const renderContent = () => {
    if (!currentUser) {
      if (route === '/register') return <RegisterPage navigate={navigate} />;
      if (route === '/admin/login') return <AdminLoginPage navigate={navigate} />;
      return <LoginPage navigate={navigate} />;
    }

    let pageElement: React.ReactNode = <CatalogPage onOpenCart={() => setCartOpen(true)} />;

    switch (route) {
      case '/katalog':
        pageElement = <CatalogPage onOpenCart={() => setCartOpen(true)} />;
        break;
      case '/pesanan':
        pageElement = <OrdersPage />;
        break;
      case '/stok':
        if (currentUser.role !== 'pelanggan') {
          pageElement = <InventoryPage />;
        }
        break;
      case '/mutasi':
        if (currentUser.role !== 'pelanggan') {
          pageElement = <MutationsPage />;
        }
        break;
      case '/laporan':
        if (currentUser.role === 'pemilik') {
          pageElement = <ReportsPage />;
        }
        break;
      case '/pengaturan':
        if (currentUser.role !== 'pelanggan') {
          pageElement = <SettingsPage />;
        }
        break;
      default:
        pageElement = <CatalogPage onOpenCart={() => setCartOpen(true)} />;
    }

    return (
      <Layout
        currentRoute={route}
        navigate={navigate}
        onOpenCart={() => setCartOpen(true)}
      >
        {pageElement}
      </Layout>
    );
  };

  return (
    <>
      {renderContent()}
      {currentUser && (
        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          navigate={navigate}
        />
      )}
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
