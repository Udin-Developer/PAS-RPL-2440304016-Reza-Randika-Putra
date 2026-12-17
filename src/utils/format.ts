import { Order, OrderStatus, UserRole } from '../types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateShort(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'pelanggan':
      return 'Pelanggan';
    case 'petugas':
      return 'Petugas Operasional';
    case 'pemilik':
      return 'Pemilik Usaha';
  }
}

export function getStockBadgeInfo(stock: number): {
  label: 'Tersedia' | 'Menipis' | 'Habis';
  className: string;
} {
  if (stock <= 0) {
    return {
      label: 'Habis',
      className: 'bg-red-50 text-red-700 border border-red-200',
    };
  }
  if (stock <= 5) {
    return {
      label: 'Menipis',
      className: 'bg-amber-50 text-amber-800 border border-amber-200',
    };
  }
  return {
    label: 'Tersedia',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  };
}

export function getOrderStatusStyle(status: OrderStatus): string {
  switch (status) {
    case 'Menunggu Pembayaran':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'Menunggu Verifikasi':
      return 'bg-sky-50 text-sky-800 border border-sky-200';
    case 'Diproses':
      return 'bg-indigo-50 text-indigo-800 border border-indigo-200';
    case 'Selesai':
      return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
    case 'Dibatalkan':
      return 'bg-red-50 text-red-700 border border-red-200';
  }
}

export function generateNextOrderCode(existingOrders: Order[]): string {
  const year = new Date().getFullYear();
  let maxNumber = 0;

  for (const order of existingOrders) {
    const match = order.orderCode.match(/ORD-\d{4}-(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  const nextNum = String(maxNumber + 1).padStart(3, '0');
  return `ORD-${year}-${nextNum}`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOrdersToCsv(orders: Order[], filenamePrefix = 'laporan-penjualan-stokku'): void {
  const headers = [
    'Kode Pesanan',
    'Tanggal',
    'Nama Pelanggan',
    'Telepon',
    'Metode Pembayaran',
    'Referensi Bayar',
    'Status',
    'Jumlah Item',
    'Rincian Produk',
    'Total (Rp)',
  ];

  const rows = orders.map((order) => {
    const totalQty = order.items.reduce((acc, item) => acc + item.quantity, 0);
    const productSummary = order.items
      .map((item) => `${item.productName} (${item.quantity}x)`)
      .join('; ');

    return [
      order.orderCode,
      formatDateTime(order.createdAt),
      order.customerName,
      order.customerPhone,
      order.paymentMethod,
      order.paymentReference || '-',
      order.status,
      totalQty,
      productSummary,
      order.totalAmount,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
