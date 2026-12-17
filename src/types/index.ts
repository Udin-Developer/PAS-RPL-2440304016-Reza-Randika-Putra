export type UserRole = 'pelanggan' | 'petugas' | 'pemilik';

export type AuthPortal = 'main' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export type ProductCategory =
  | 'Minuman'
  | 'Pangan & Herbal'
  | 'Makanan Ringan'
  | 'Bumbu & Sambal'
  | 'Kerajinan & Tekstil';

export type ProductVisualPreset = 'gula-aren' | 'tas-pandan' | 'minyak-vco' | 'default';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  stock: number;
  unit: string;
  imageUrl?: string;
  visualPreset?: ProductVisualPreset;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type PaymentMethod = 'Transfer Bank' | 'QRIS' | 'Tunai/COD';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Menunggu Verifikasi'
  | 'Diproses'
  | 'Selesai'
  | 'Dibatalkan';

export interface OrderItem {
  productId: string;
  sku: string;
  productName: string;
  unit: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTimelineEntry {
  id: string;
  status: OrderStatus;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  note: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  customerNote: string;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export type StockMutationType = 'MASUK' | 'KELUAR' | 'PENGEMBALIAN' | 'PENYESUAIAN';

export interface StockMutation {
  id: string;
  productId: string;
  productSku: string;
  productName: string;
  type: StockMutationType;
  quantityChange: number;
  stockBefore: number;
  stockAfter: number;
  orderCode?: string;
  actorName: string;
  actorRole: UserRole;
  note: string;
  createdAt: string;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message: string;
}

export interface LocalEmailNotification {
  id: string;
  recipientEmail: string;
  subject: string;
  otpCode: string;
  createdAt: string;
}

export type AppRoute =
  | '/login'
  | '/register'
  | '/admin/login'
  | '/katalog'
  | '/pesanan'
  | '/stok'
  | '/mutasi'
  | '/laporan'
  | '/pengaturan';
