import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AuthPortal,
  CartItem,
  LocalEmailNotification,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductVisualPreset,
  StockMutation,
  ToastMessage,
  ToastType,
  User,
} from '../types';
import { generateId, generateNextOrderCode } from '../utils/format';
import {
  initializeStorage,
  resetAllStorageData,
  saveCart,
  saveMutations,
  saveOrders,
  saveProducts,
  saveSessionUserId,
  saveUsers,
} from '../utils/storage';

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface PendingOtp {
  email: string;
  portal: AuthPortal;
  code: string;
  expiresAt: number;
}

interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  customerNote: string;
  paymentMethod: PaymentMethod;
  paymentReference: string;
}

interface ProductFormInput {
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  stock: number;
  unit: string;
  imageUrl?: string;
  visualPreset?: ProductVisualPreset;
}

interface AppContextValue {
  users: User[];
  products: Product[];
  orders: Order[];
  mutations: StockMutation[];
  currentUser: User | null;
  cart: CartItem[];
  toasts: ToastMessage[];
  emailNotifications: LocalEmailNotification[];
  showToast: (type: ToastType, title: string, message: string) => void;
  dismissToast: (id: string) => void;
  dismissEmailNotification: (id: string) => void;
  loginMainPortal: (email: string, password: string) => ActionResult<User>;
  loginAdminPortal: (email: string, password: string) => ActionResult<User>;
  registerCustomer: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => ActionResult<User>;
  requestPasswordResetOtp: (email: string, portal: AuthPortal) => ActionResult;
  verifyPasswordResetOtp: (email: string, portal: AuthPortal, code: string) => ActionResult;
  completePasswordReset: (
    email: string,
    portal: AuthPortal,
    code: string,
    newPassword: string
  ) => ActionResult;
  logout: () => void;
  addToCart: (productId: string, quantity?: number) => ActionResult;
  updateCartQuantity: (productId: string, quantity: number) => ActionResult;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  createOrder: (input: CreateOrderInput) => ActionResult<Order>;
  submitPaymentConfirmation: (orderId: string, reference: string, note?: string) => ActionResult;
  transitionOrderStatus: (orderId: string, nextStatus: OrderStatus, note?: string) => ActionResult;
  createProduct: (input: ProductFormInput) => ActionResult<Product>;
  updateProduct: (productId: string, input: Omit<ProductFormInput, 'stock'>) => ActionResult;
  addIncomingStock: (productId: string, quantity: number, note: string) => ActionResult;
  adjustStock: (productId: string, newStock: number, note: string) => ActionResult;
  resetLocalData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  'Menunggu Pembayaran': ['Menunggu Verifikasi', 'Dibatalkan'],
  'Menunggu Verifikasi': ['Diproses', 'Dibatalkan'],
  Diproses: ['Selesai', 'Dibatalkan'],
  Selesai: [],
  Dibatalkan: [],
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => initializeStorage(), []);

  const [users, setUsers] = useState<User[]>(initial.users);
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [mutations, setMutations] = useState<StockMutation[]>(initial.mutations);
  const [sessionUserId, setSessionUserId] = useState<string | null>(initial.sessionUserId);
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [emailNotifications, setEmailNotifications] = useState<LocalEmailNotification[]>([]);
  const [pendingOtps, setPendingOtps] = useState<Record<string, PendingOtp>>({});

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId]
  );

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveMutations(mutations);
  }, [mutations]);

  useEffect(() => {
    saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, message: string) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-4), { id, type, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
    },
    []
  );

  const dismissEmailNotification = useCallback((id: string) => {
    setEmailNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const loginMainPortal = useCallback(
    (email: string, password: string): ActionResult<User> => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);

      if (!user) {
        return { ok: false, error: 'Email atau kata sandi tidak valid.' };
      }

      if (user.role === 'petugas') {
        return {
          ok: false,
          error: 'Akun Petugas hanya dapat masuk melalui Portal Admin Petugas.',
        };
      }

      if (user.password !== password) {
        return { ok: false, error: 'Email atau kata sandi tidak valid.' };
      }

      setSessionUserId(user.id);
      showToast('success', 'Berhasil Masuk', `Selamat datang kembali, ${user.name}.`);
      return { ok: true, data: user };
    },
    [users, showToast]
  );

  const loginAdminPortal = useCallback(
    (email: string, password: string): ActionResult<User> => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);

      if (!user) {
        return { ok: false, error: 'Email atau kata sandi petugas tidak valid.' };
      }

      if (user.role !== 'petugas') {
        return {
          ok: false,
          error: 'Portal Admin ini khusus untuk Petugas Operasional.',
        };
      }

      if (user.password !== password) {
        return { ok: false, error: 'Email atau kata sandi petugas tidak valid.' };
      }

      setSessionUserId(user.id);
      showToast('success', 'Akses Petugas Aktif', `Masuk sebagai ${user.name}.`);
      return { ok: true, data: user };
    },
    [users, showToast]
  );

  const registerCustomer = useCallback(
    (input: { name: string; email: string; phone: string; password: string }): ActionResult<User> => {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const phone = input.phone.trim();

      if (!name || name.length < 2) {
        return { ok: false, error: 'Nama lengkap minimal 2 karakter.' };
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { ok: false, error: 'Format alamat email tidak valid.' };
      }
      if (!phone || !/^[0-9+\-\s]{9,16}$/.test(phone)) {
        return { ok: false, error: 'Nomor telepon harus terdiri dari 9–16 digit angka.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
      }

      const exists = users.some((u) => u.email.toLowerCase() === email);
      if (exists) {
        return { ok: false, error: 'Email tersebut sudah terdaftar. Silakan gunakan email lain.' };
      }

      const newUser: User = {
        id: generateId('usr'),
        name,
        email,
        phone,
        password: input.password,
        role: 'pelanggan',
        createdAt: new Date().toISOString(),
      };

      setUsers((prev) => [...prev, newUser]);
      setSessionUserId(newUser.id);
      showToast('success', 'Pendaftaran Berhasil', `Akun pelanggan ${name} siap digunakan.`);
      return { ok: true, data: newUser };
    },
    [users, showToast]
  );

  const requestPasswordResetOtp = useCallback(
    (email: string, portal: AuthPortal): ActionResult => {
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalized);

      if (!user) {
        return { ok: false, error: 'Email tidak ditemukan dalam sistem.' };
      }

      if (portal === 'main' && user.role === 'petugas') {
        return {
          ok: false,
          error: 'Akun Petugas hanya dapat mereset sandi melalui Portal Admin Petugas.',
        };
      }

      if (portal === 'admin' && user.role !== 'petugas') {
        return {
          ok: false,
          error: 'Portal Admin ini khusus untuk reset sandi akun Petugas Operasional.',
        };
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const key = `${portal}:${normalized}`;

      setPendingOtps((prev) => ({
        ...prev,
        [key]: {
          email: normalized,
          portal,
          code,
          expiresAt: Date.now() + 10 * 60 * 1000,
        },
      }));

      const notif: LocalEmailNotification = {
        id: generateId('mail'),
        recipientEmail: user.email,
        subject: 'Kode OTP Reset Kata Sandi — StokKu UMKM',
        otpCode: code,
        createdAt: new Date().toISOString(),
      };

      setEmailNotifications((prev) => [notif, ...prev.slice(0, 2)]);
      showToast(
        'info',
        'Kode OTP Terkirim',
        `Simulasi email lokal telah mengirim kode 6-digit ke ${user.email}.`
      );
      return { ok: true };
    },
    [users, showToast]
  );

  const verifyPasswordResetOtp = useCallback(
    (email: string, portal: AuthPortal, code: string): ActionResult => {
      const key = `${portal}:${email.trim().toLowerCase()}`;
      const record = pendingOtps[key];

      if (!record) {
        return { ok: false, error: 'Sesi OTP tidak ditemukan. Silakan kirim ulang kode OTP.' };
      }
      if (Date.now() > record.expiresAt) {
        return { ok: false, error: 'Kode OTP telah kedaluwarsa. Silakan minta kode baru.' };
      }
      if (record.code !== code.trim()) {
        return { ok: false, error: 'Kode OTP tidak sesuai. Periksa kembali kode 6-digit Anda.' };
      }

      return { ok: true };
    },
    [pendingOtps]
  );

  const completePasswordReset = useCallback(
    (email: string, portal: AuthPortal, code: string, newPassword: string): ActionResult => {
      const verify = verifyPasswordResetOtp(email, portal, code);
      if (!verify.ok) return verify;

      if (newPassword.length < 6) {
        return { ok: false, error: 'Kata sandi baru minimal 6 karakter.' };
      }

      const normalized = email.trim().toLowerCase();
      setUsers((prev) =>
        prev.map((u) => (u.email.toLowerCase() === normalized ? { ...u, password: newPassword } : u))
      );

      const key = `${portal}:${normalized}`;
      setPendingOtps((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });

      showToast(
        'success',
        'Kata Sandi Diperbarui',
        'Kata sandi baru telah disimpan. Silakan masuk menggunakan kata sandi baru Anda.'
      );
      return { ok: true };
    },
    [verifyPasswordResetOtp, showToast]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    setCart([]);
    showToast('info', 'Sesi Berakhir', 'Anda telah keluar dari akun.');
  }, [showToast]);

  const addToCart = useCallback(
    (productId: string, quantity = 1): ActionResult => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Produk tidak ditemukan.' };
      }
      if (quantity <= 0 || !Number.isInteger(quantity)) {
        const msg = 'Jumlah pembelian harus lebih dari 0.';
        showToast('error', 'Jumlah Tidak Valid', msg);
        return { ok: false, error: msg };
      }

      const existing = cart.find((c) => c.productId === productId);
      const desiredQty = (existing?.quantity ?? 0) + quantity;

      if (product.stock <= 0 || desiredQty > product.stock) {
        const msg = `Stok tidak mencukupi. Sisa stok saat ini: ${product.stock} unit`;
        showToast('error', 'Stok Tidak Mencukupi', msg);
        return { ok: false, error: msg };
      }

      setCart((prev) => {
        if (existing) {
          return prev.map((c) =>
            c.productId === productId ? { ...c, quantity: desiredQty } : c
          );
        }
        return [...prev, { productId, quantity }];
      });

      showToast('success', 'Ditambahkan ke Keranjang', `${product.name} (${quantity} ${product.unit})`);
      return { ok: true };
    },
    [products, cart, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number): ActionResult => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Produk tidak ditemukan.' };
      }
      if (quantity <= 0) {
        const msg = 'Jumlah item minimal 1 unit. Gunakan tombol hapus untuk mengeluarkan item.';
        showToast('error', 'Jumlah Tidak Valid', msg);
        return { ok: false, error: msg };
      }
      if (quantity > product.stock) {
        const msg = `Stok tidak mencukupi. Sisa stok saat ini: ${product.stock} unit`;
        showToast('error', 'Melebihi Stok Tersedia', msg);
        return { ok: false, error: msg };
      }

      setCart((prev) =>
        prev.map((c) => (c.productId === productId ? { ...c, quantity } : c))
      );
      return { ok: true };
    },
    [products, showToast]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const createOrder = useCallback(
    (input: CreateOrderInput): ActionResult<Order> => {
      if (!currentUser) {
        return { ok: false, error: 'Silakan masuk terlebih dahulu untuk membuat pesanan.' };
      }
      if (cart.length === 0) {
        const msg = 'Keranjang belanja masih kosong.';
        showToast('error', 'Keranjang Kosong', msg);
        return { ok: false, error: msg };
      }

      const customerName = input.customerName.trim();
      const customerPhone = input.customerPhone.trim();
      const shippingAddress = input.shippingAddress.trim();
      const paymentReference = input.paymentReference.trim();

      if (!customerName || !customerPhone || !shippingAddress) {
        const msg = 'Nama penerima, nomor telepon, dan alamat pengiriman wajib diisi.';
        showToast('error', 'Data Pengiriman Belum Lengkap', msg);
        return { ok: false, error: msg };
      }

      const orderItems: OrderItem[] = [];
      for (const cartItem of cart) {
        const product = products.find((p) => p.id === cartItem.productId);
        if (!product) {
          const msg = 'Salah satu produk di keranjang sudah tidak tersedia.';
          showToast('error', 'Produk Tidak Ditemukan', msg);
          return { ok: false, error: msg };
        }
        if (cartItem.quantity <= 0) {
          const msg = `Jumlah pesanan untuk ${product.name} harus lebih dari 0.`;
          showToast('error', 'Jumlah Tidak Valid', msg);
          return { ok: false, error: msg };
        }
        if (cartItem.quantity > product.stock) {
          const msg = `Stok tidak mencukupi. Sisa stok saat ini: ${product.stock} unit`;
          showToast('error', 'Stok Tidak Mencukupi', `${product.name}: ${msg}`);
          return { ok: false, error: msg };
        }

        orderItems.push({
          productId: product.id,
          sku: product.sku,
          productName: product.name,
          unit: product.unit,
          price: product.price,
          quantity: cartItem.quantity,
          subtotal: product.price * cartItem.quantity,
        });
      }

      const now = new Date().toISOString();
      const orderCode = generateNextOrderCode(orders);
      const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
      const initialStatus: OrderStatus =
        paymentReference.length > 0 ? 'Menunggu Verifikasi' : 'Menunggu Pembayaran';

      const initialNote =
        paymentReference.length > 0
          ? `Pesanan dibuat dengan metode ${input.paymentMethod} (Ref: ${paymentReference}). Menunggu verifikasi petugas.`
          : `Pesanan dibuat dengan metode ${input.paymentMethod}. Menunggu konfirmasi pembayaran.`;

      const newOrder: Order = {
        id: generateId('ord'),
        orderCode,
        customerId: currentUser.id,
        customerName,
        customerEmail: currentUser.email,
        customerPhone,
        shippingAddress,
        customerNote: input.customerNote.trim(),
        paymentMethod: input.paymentMethod,
        paymentReference,
        items: orderItems,
        totalAmount,
        status: initialStatus,
        timeline: [
          {
            id: generateId('tl'),
            status: initialStatus,
            timestamp: now,
            actorName: currentUser.name,
            actorRole: currentUser.role,
            note: initialNote,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      const newMutations: StockMutation[] = [];
      const updatedProducts = products.map((product) => {
        const ordered = orderItems.find((item) => item.productId === product.id);
        if (!ordered) return product;

        const stockBefore = product.stock;
        const stockAfter = stockBefore - ordered.quantity;

        newMutations.push({
          id: generateId('mut'),
          productId: product.id,
          productSku: product.sku,
          productName: product.name,
          type: 'KELUAR',
          quantityChange: -ordered.quantity,
          stockBefore,
          stockAfter,
          orderCode,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          note: `Pengurangan stok otomatis dari pesanan ${orderCode}.`,
          createdAt: now,
        });

        return {
          ...product,
          stock: stockAfter,
          updatedAt: now,
        };
      });

      setProducts(updatedProducts);
      setMutations((prev) => [...newMutations, ...prev]);
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);

      showToast(
        'success',
        `Pesanan ${orderCode} Dibuat`,
        'Stok produk telah diperbarui otomatis.'
      );
      return { ok: true, data: newOrder };
    },
    [currentUser, cart, products, orders, showToast]
  );

  const submitPaymentConfirmation = useCallback(
    (orderId: string, reference: string, note = ''): ActionResult => {
      if (!currentUser) {
        return { ok: false, error: 'Sesi pengguna tidak ditemukan.' };
      }

      const trimmedRef = reference.trim();
      if (!trimmedRef) {
        const msg = 'Nomor referensi atau bukti pembayaran wajib diisi.';
        showToast('error', 'Referensi Pembayaran Kosong', msg);
        return { ok: false, error: msg };
      }

      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) {
        return { ok: false, error: 'Pesanan tidak ditemukan.' };
      }

      if (targetOrder.status !== 'Menunggu Pembayaran') {
        const msg = `Konfirmasi pembayaran tidak dapat dilakukan pada status "${targetOrder.status}".`;
        showToast('error', 'Status Tidak Valid', msg);
        return { ok: false, error: msg };
      }

      const now = new Date().toISOString();
      const timelineNote = note.trim()
        ? `Konfirmasi pembayaran dikirim (Ref: ${trimmedRef}). Catatan: ${note.trim()}`
        : `Konfirmasi pembayaran dikirim (Ref: ${trimmedRef}). Menunggu verifikasi petugas.`;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                paymentReference: trimmedRef,
                status: 'Menunggu Verifikasi',
                updatedAt: now,
                timeline: [
                  ...order.timeline,
                  {
                    id: generateId('tl'),
                    status: 'Menunggu Verifikasi',
                    timestamp: now,
                    actorName: currentUser.name,
                    actorRole: currentUser.role,
                    note: timelineNote,
                  },
                ],
              }
            : order
        )
      );

      showToast(
        'success',
        'Konfirmasi Pembayaran Terkirim',
        `Pesanan ${targetOrder.orderCode} kini menunggu verifikasi petugas.`
      );
      return { ok: true };
    },
    [currentUser, orders, showToast]
  );

  const transitionOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, note = ''): ActionResult => {
      if (!currentUser) {
        return { ok: false, error: 'Sesi pengguna tidak ditemukan.' };
      }

      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) {
        return { ok: false, error: 'Pesanan tidak ditemukan.' };
      }

      if (targetOrder.status === 'Selesai' || targetOrder.status === 'Dibatalkan') {
        const msg = `Transisi status ditolak: pesanan dengan status "${targetOrder.status}" bersifat final.`;
        showToast('error', 'Transisi Status Ilegal', msg);
        return { ok: false, error: msg };
      }

      if (
        nextStatus !== 'Dibatalkan' &&
        currentUser.role === 'pelanggan'
      ) {
        const msg = 'Pelanggan hanya dapat membatalkan pesanan atau mengirim konfirmasi pembayaran.';
        showToast('error', 'Akses Ditolak', msg);
        return { ok: false, error: msg };
      }

      const allowed = ALLOWED_TRANSITIONS[targetOrder.status];
      if (!allowed.includes(nextStatus)) {
        const msg = `Transisi dari "${targetOrder.status}" ke "${nextStatus}" tidak diperbolehkan.`;
        showToast('error', 'Transisi Status Ilegal', msg);
        return { ok: false, error: msg };
      }

      const now = new Date().toISOString();
      const defaultNotes: Record<OrderStatus, string> = {
        'Menunggu Pembayaran': 'Menunggu pembayaran dari pelanggan.',
        'Menunggu Verifikasi': 'Pembayaran diajukan untuk diverifikasi.',
        Diproses: 'Pembayaran terverifikasi. Pesanan sedang diproses dan dikemas.',
        Selesai: 'Pesanan telah selesai diterima oleh pelanggan.',
        Dibatalkan: 'Pesanan dibatalkan. Stok produk dikembalikan otomatis ke gudang.',
      };

      const finalNote = note.trim() || defaultNotes[nextStatus];

      if (nextStatus === 'Dibatalkan') {
        const restoreMutations: StockMutation[] = [];
        const updatedProducts = products.map((product) => {
          const item = targetOrder.items.find((i) => i.productId === product.id);
          if (!item) return product;

          const stockBefore = product.stock;
          const stockAfter = stockBefore + item.quantity;

          restoreMutations.push({
            id: generateId('mut'),
            productId: product.id,
            productSku: product.sku,
            productName: product.name,
            type: 'PENGEMBALIAN',
            quantityChange: item.quantity,
            stockBefore,
            stockAfter,
            orderCode: targetOrder.orderCode,
            actorName: currentUser.name,
            actorRole: currentUser.role,
            note: `Pengembalian stok otomatis karena pembatalan pesanan ${targetOrder.orderCode}.`,
            createdAt: now,
          });

          return {
            ...product,
            stock: stockAfter,
            updatedAt: now,
          };
        });

        setProducts(updatedProducts);
        setMutations((prev) => [...restoreMutations, ...prev]);
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: nextStatus,
                updatedAt: now,
                timeline: [
                  ...order.timeline,
                  {
                    id: generateId('tl'),
                    status: nextStatus,
                    timestamp: now,
                    actorName: currentUser.name,
                    actorRole: currentUser.role,
                    note: finalNote,
                  },
                ],
              }
            : order
        )
      );

      showToast(
        nextStatus === 'Dibatalkan' ? 'warning' : 'success',
        `Status Diperbarui: ${nextStatus}`,
        nextStatus === 'Dibatalkan'
          ? `Pesanan ${targetOrder.orderCode} dibatalkan dan stok dikembalikan otomatis.`
          : `Pesanan ${targetOrder.orderCode} berhasil dipindahkan ke status ${nextStatus}.`
      );
      return { ok: true };
    },
    [currentUser, orders, products, showToast]
  );

  const createProduct = useCallback(
    (input: ProductFormInput): ActionResult<Product> => {
      if (!currentUser || currentUser.role === 'pelanggan') {
        return { ok: false, error: 'Akses ditolak.' };
      }

      const sku = input.sku.trim().toUpperCase();
      const name = input.name.trim();
      const unit = input.unit.trim() || 'Pcs';

      if (!sku || !name) {
        const msg = 'SKU dan nama produk wajib diisi.';
        showToast('error', 'Data Produk Tidak Lengkap', msg);
        return { ok: false, error: msg };
      }
      if (products.some((p) => p.sku.toUpperCase() === sku)) {
        const msg = `Kode SKU "${sku}" sudah digunakan produk lain.`;
        showToast('error', 'Duplikasi SKU', msg);
        return { ok: false, error: msg };
      }
      if (!Number.isFinite(input.price) || input.price <= 0) {
        const msg = 'Harga produk harus lebih besar dari Rp 0.';
        showToast('error', 'Harga Tidak Valid', msg);
        return { ok: false, error: msg };
      }
      if (!Number.isInteger(input.stock) || input.stock < 0) {
        const msg = 'Stok produk tidak boleh bernilai negatif (< 0).';
        showToast('error', 'Stok Tidak Valid', msg);
        return { ok: false, error: msg };
      }

      const now = new Date().toISOString();
      const newProduct: Product = {
        id: generateId('prd'),
        sku,
        name,
        category: input.category,
        description: input.description.trim() || 'Produk UMKM unggulan StokKu.',
        price: Math.round(input.price),
        stock: input.stock,
        unit,
        imageUrl: input.imageUrl?.trim() || undefined,
        visualPreset: input.visualPreset ?? 'default',
        createdAt: now,
        updatedAt: now,
      };

      setProducts((prev) => [newProduct, ...prev]);

      if (input.stock > 0) {
        const mutation: StockMutation = {
          id: generateId('mut'),
          productId: newProduct.id,
          productSku: newProduct.sku,
          productName: newProduct.name,
          type: 'MASUK',
          quantityChange: input.stock,
          stockBefore: 0,
          stockAfter: input.stock,
          actorName: currentUser.name,
          actorRole: currentUser.role,
          note: 'Stok awal saat penambahan produk baru.',
          createdAt: now,
        };
        setMutations((prev) => [mutation, ...prev]);
      }

      showToast('success', 'Produk Ditambahkan', `${newProduct.name} (${newProduct.sku}) tersimpan.`);
      return { ok: true, data: newProduct };
    },
    [currentUser, products, showToast]
  );

  const updateProduct = useCallback(
    (productId: string, input: Omit<ProductFormInput, 'stock'>): ActionResult => {
      if (!currentUser || currentUser.role === 'pelanggan') {
        return { ok: false, error: 'Akses ditolak.' };
      }

      const sku = input.sku.trim().toUpperCase();
      const name = input.name.trim();
      const unit = input.unit.trim() || 'Pcs';

      if (!sku || !name) {
        const msg = 'SKU dan nama produk wajib diisi.';
        showToast('error', 'Data Produk Tidak Lengkap', msg);
        return { ok: false, error: msg };
      }
      if (products.some((p) => p.id !== productId && p.sku.toUpperCase() === sku)) {
        const msg = `Kode SKU "${sku}" sudah digunakan produk lain.`;
        showToast('error', 'Duplikasi SKU', msg);
        return { ok: false, error: msg };
      }
      if (!Number.isFinite(input.price) || input.price <= 0) {
        const msg = 'Harga produk harus lebih besar dari Rp 0.';
        showToast('error', 'Harga Tidak Valid', msg);
        return { ok: false, error: msg };
      }

      const now = new Date().toISOString();
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                sku,
                name,
                category: input.category,
                description: input.description.trim() || p.description,
                price: Math.round(input.price),
                unit,
                updatedAt: now,
              }
            : p
        )
      );

      showToast('success', 'Produk Diperbarui', `Detail ${name} berhasil disimpan.`);
      return { ok: true };
    },
    [currentUser, products, showToast]
  );

  const addIncomingStock = useCallback(
    (productId: string, quantity: number, note: string): ActionResult => {
      if (!currentUser || currentUser.role === 'pelanggan') {
        return { ok: false, error: 'Akses ditolak.' };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        const msg = 'Jumlah stok masuk harus berupa bilangan bulat positif (> 0).';
        showToast('error', 'Jumlah Stok Masuk Tidak Valid', msg);
        return { ok: false, error: msg };
      }

      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Produk tidak ditemukan.' };
      }

      const now = new Date().toISOString();
      const stockBefore = product.stock;
      const stockAfter = stockBefore + quantity;

      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: stockAfter, updatedAt: now } : p))
      );

      const mutation: StockMutation = {
        id: generateId('mut'),
        productId: product.id,
        productSku: product.sku,
        productName: product.name,
        type: 'MASUK',
        quantityChange: quantity,
        stockBefore,
        stockAfter,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        note: note.trim() || 'Penambahan stok masuk dari pemasok.',
        createdAt: now,
      };

      setMutations((prev) => [mutation, ...prev]);
      showToast(
        'success',
        'Stok Masuk Dicatat',
        `${product.name}: +${quantity} ${product.unit} (Total: ${stockAfter}).`
      );
      return { ok: true };
    },
    [currentUser, products, showToast]
  );

  const adjustStock = useCallback(
    (productId: string, newStock: number, note: string): ActionResult => {
      if (!currentUser || currentUser.role === 'pelanggan') {
        return { ok: false, error: 'Akses ditolak.' };
      }
      if (!Number.isInteger(newStock) || newStock < 0) {
        const msg = 'Nilai stok baru tidak boleh negatif (< 0).';
        showToast('error', 'Penyesuaian Ditolak', msg);
        return { ok: false, error: msg };
      }

      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Produk tidak ditemukan.' };
      }

      const delta = newStock - product.stock;
      if (delta === 0) {
        const msg = 'Jumlah stok baru sama dengan stok saat ini.';
        showToast('warning', 'Tidak Ada Perubahan', msg);
        return { ok: false, error: msg };
      }

      const now = new Date().toISOString();
      const stockBefore = product.stock;

      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: newStock, updatedAt: now } : p))
      );

      const mutation: StockMutation = {
        id: generateId('mut'),
        productId: product.id,
        productSku: product.sku,
        productName: product.name,
        type: 'PENYESUAIAN',
        quantityChange: delta,
        stockBefore,
        stockAfter: newStock,
        actorName: currentUser.name,
        actorRole: currentUser.role,
        note: note.trim() || 'Penyesuaian stok hasil stock opname.',
        createdAt: now,
      };

      setMutations((prev) => [mutation, ...prev]);
      showToast(
        'success',
        'Penyesuaian Stok Disimpan',
        `${product.name} disesuaikan dari ${stockBefore} menjadi ${newStock} ${product.unit}.`
      );
      return { ok: true };
    },
    [currentUser, products, showToast]
  );

  const resetLocalData = useCallback(() => {
    const fresh = resetAllStorageData();
    setUsers(fresh.users);
    setProducts(fresh.products);
    setOrders(fresh.orders);
    setMutations(fresh.mutations);
    setCart([]);

    if (currentUser) {
      const matchingSeedUser = fresh.users.find((u) => u.email === currentUser.email);
      setSessionUserId(matchingSeedUser ? matchingSeedUser.id : null);
    }

    showToast(
      'success',
      'Data Lokal Direset',
      'Seluruh produk, transaksi, mutasi stok, dan akun awal telah dikembalikan ke kondisi awal.'
    );
  }, [currentUser, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      users,
      products,
      orders,
      mutations,
      currentUser,
      cart,
      toasts,
      emailNotifications,
      showToast,
      dismissToast,
      dismissEmailNotification,
      loginMainPortal,
      loginAdminPortal,
      registerCustomer,
      requestPasswordResetOtp,
      verifyPasswordResetOtp,
      completePasswordReset,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      createOrder,
      submitPaymentConfirmation,
      transitionOrderStatus,
      createProduct,
      updateProduct,
      addIncomingStock,
      adjustStock,
      resetLocalData,
    }),
    [
      users,
      products,
      orders,
      mutations,
      currentUser,
      cart,
      toasts,
      emailNotifications,
      showToast,
      dismissToast,
      dismissEmailNotification,
      loginMainPortal,
      loginAdminPortal,
      registerCustomer,
      requestPasswordResetOtp,
      verifyPasswordResetOtp,
      completePasswordReset,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      createOrder,
      submitPaymentConfirmation,
      transitionOrderStatus,
      createProduct,
      updateProduct,
      addIncomingStock,
      adjustStock,
      resetLocalData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
