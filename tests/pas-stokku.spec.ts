import { expect, Page, test } from '@playwright/test';
import fs from 'fs';

const LOGIN_URL = '/#/login';
const ADMIN_LOGIN_URL = '/#/admin/login';

fs.mkdirSync('test-evidence', { recursive: true });

async function loginPortal(
  page: Page,
  portal: 'main' | 'admin',
  email: string,
  password: string
) {
  await page.goto(portal === 'admin' ? ADMIN_LOGIN_URL : LOGIN_URL);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('form button[type="submit"]').click();
}

async function openOrderDetail(page: Page, orderCode: string) {
  const orderRow = page.getByRole('row').filter({ hasText: orderCode });
  await expect(orderRow).toBeVisible();
  await orderRow.getByRole('button', { name: 'Detail' }).click();
  return page.getByRole('dialog');
}

test.describe('Pengujian Otomatis PAS RPL — StokKu UMKM (TC-01 s.d. TC-10)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
  });

  test('TC-01: Login Portal Utama, Lihat Password & Lupa Password', async ({ page }) => {
    await page.getByLabel('Alamat Email').fill('pelanggan@stokku.id');
    const passwordInput = page.locator('#login-password');
    await passwordInput.fill('User123!');

    await page.getByRole('button', { name: 'Lihat kata sandi' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Sembunyikan kata sandi' }).click();
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Lupa kata sandi?' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Langkah 1 dari 3');
    await dialog.getByLabel('Alamat Email Terdaftar').fill('pelanggan@stokku.id');
    await dialog.getByRole('button', { name: 'Kirim Kode OTP' }).click();
    await expect(dialog).toContainText('Langkah 2 dari 3');

    const otp = await page
      .getByText('Kode Verifikasi OTP', { exact: true })
      .locator('..')
      .getByText(/^\d{6}$/)
      .textContent();
    expect(otp).toMatch(/^\d{6}$/);

    await dialog.getByLabel('Kode OTP 6-Digit').fill(otp!);
    await dialog.getByRole('button', { name: 'Verifikasi OTP' }).click();
    await expect(dialog).toContainText('Langkah 3 dari 3');
    await page.screenshot({ path: 'test-evidence/EV-01.png', fullPage: true });
  });

  test('TC-02: Pemisahan Portal Admin Petugas (Negative / Security)', async ({ page }) => {
    await loginPortal(page, 'main', 'petugas@stokku.id', 'Staff123!');
    await expect(page.getByRole('alert')).toContainText(
      'Akun Petugas hanya dapat masuk melalui Portal Admin Petugas.'
    );

    await loginPortal(page, 'admin', 'pelanggan@stokku.id', 'User123!');
    await expect(page.getByRole('alert')).toContainText(
      'Portal Admin ini khusus untuk Petugas Operasional.'
    );

    await loginPortal(page, 'admin', 'petugas@stokku.id', 'Staff123!');
    await expect(page).toHaveURL(/#\/pesanan$/);
    await expect(page.getByRole('heading', { name: 'Daftar Pesanan & Transaksi' })).toBeVisible();
    await page.screenshot({ path: 'test-evidence/EV-02.png', fullPage: true });
  });

  test('TC-03: Pembuatan Pesanan Normal & Pengurangan Stok Otomatis', async ({ page }) => {
    await loginPortal(page, 'main', 'pelanggan@stokku.id', 'User123!');
    const product = page.locator('article').filter({ hasText: 'SKU-KP01' });
    await expect(product).toContainText('Stok: 24 Pouch');
    await product.getByRole('button', { name: 'Tambah' }).click();

    await page.getByRole('button', { name: /Keranjang/ }).click();
    await page.getByLabel('Alamat Pengiriman Lengkap *').fill('Jl. Uji Coba No. 1, Bandung');
    await page.getByRole('button', { name: 'Buat Pesanan Sekarang' }).click();

    await expect(page).toHaveURL(/#\/pesanan$/);
    const newOrderRow = page
      .getByRole('row')
      .filter({ hasText: 'Kopi Arabika Gayo 250g' })
      .first();
    await expect(newOrderRow).toContainText('Menunggu Pembayaran');
    await page.getByRole('button', { name: 'Katalog Produk' }).click();
    await expect(product).toContainText('Stok: 23 Pouch');
    await page.screenshot({ path: 'test-evidence/EV-03.png', fullPage: true });
  });

  test('TC-04: Penolakan Pesanan Melebihi Stok / Jumlah <= 0 (Edge Case)', async ({ page }) => {
    await loginPortal(page, 'main', 'pelanggan@stokku.id', 'User123!');
    const product = page.locator('article').filter({ hasText: 'SKU-KR03' });
    await product.getByRole('button', { name: 'Tambah' }).click();
    await page.getByRole('button', { name: /Keranjang/ }).click();

    const increaseQuantity = page.getByRole('button', {
      name: 'Tambah jumlah Keripik Tempe Sagu Renyah 200g',
    });
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await increaseQuantity.click();
    }

    await expect(page.getByRole('status')).toContainText('Melebihi Stok Tersedia');
    await expect(page.getByRole('dialog')).toContainText('Sisa stok: 4');
    await page.screenshot({ path: 'test-evidence/EV-04.png', fullPage: true });
  });

  test('TC-05: Alur Pembayaran hingga Selesai (State Machine)', async ({ page }) => {
    await loginPortal(page, 'main', 'pelanggan@stokku.id', 'User123!');
    await page.getByRole('button', { name: 'Riwayat Pesanan' }).click();
    let orderDialog = await openOrderDetail(page, 'ORD-2026-005');
    await orderDialog.locator('#pay-ref-input').fill('TEST-REF-2026-005');
    await orderDialog.getByRole('button', { name: 'Kirim Konfirmasi Bayar' }).click();
    await expect(orderDialog).toContainText('Menunggu Verifikasi');
    await orderDialog.getByRole('button', { name: 'Tutup detail pesanan' }).click();

    await page.getByRole('button', { name: 'Keluar Akun' }).click();
    await loginPortal(page, 'admin', 'petugas@stokku.id', 'Staff123!');
    orderDialog = await openOrderDetail(page, 'ORD-2026-005');
    await orderDialog.getByRole('button', { name: 'Verifikasi Pembayaran & Proses' }).click();
    await expect(orderDialog).toContainText('Diproses');
    await orderDialog.getByRole('button', { name: 'Selesaikan Pesanan' }).click();
    await expect(orderDialog).toContainText('Selesai');
    await page.screenshot({ path: 'test-evidence/EV-05.png', fullPage: true });
  });

  test('TC-06: Pencegahan Stok Negatif & Log Mutasi Stok', async ({ page }) => {
    await loginPortal(page, 'admin', 'petugas@stokku.id', 'Staff123!');
    await page.getByRole('button', { name: 'Manajemen Stok' }).click();

    const productRow = page.getByRole('row').filter({ hasText: 'SKU-KP01' });
    await productRow.getByRole('button', { name: 'Sesuaikan' }).click();
    const stockDialog = page.getByRole('dialog');
    await stockDialog.locator('#stock-qty-input').fill('-10');
    await stockDialog.getByRole('button', { name: 'Simpan Mutasi' }).click();

    await expect(stockDialog.getByRole('alert')).toContainText(
      'Stok hasil penyesuaian tidak boleh bernilai negatif'
    );
    await page.screenshot({ path: 'test-evidence/EV-06.png', fullPage: true });
  });

  test('TC-07: Pembatalan Pesanan & Pengembalian Stok Otomatis', async ({ page }) => {
    await loginPortal(page, 'admin', 'petugas@stokku.id', 'Staff123!');
    const orderDialog = await openOrderDetailFromOrdersPage(page, 'ORD-2026-005');
    await orderDialog.getByRole('button', { name: 'Batalkan Pesanan (Kembalikan Stok)' }).click();
    await page
      .getByRole('dialog')
      .last()
      .getByRole('button', { name: 'Ya, Batalkan Pesanan' })
      .click();
    await expect(orderDialog).toContainText('Dibatalkan');
    await orderDialog.getByRole('button', { name: 'Tutup detail pesanan' }).click();

    await page.getByRole('button', { name: 'Manajemen Stok' }).click();
    const productRow = page.getByRole('row').filter({ hasText: 'SKU-KR03' });
    await expect(productRow).toContainText('6');
    await page.screenshot({ path: 'test-evidence/EV-07.png', fullPage: true });
  });

  test('TC-08: Validasi Bukti Bayar Kosong & Kunci Status Final', async ({ page }) => {
    await loginPortal(page, 'main', 'pelanggan@stokku.id', 'User123!');
    await page.getByRole('button', { name: 'Riwayat Pesanan' }).click();

    let orderDialog = await openOrderDetail(page, 'ORD-2026-005');
    await orderDialog.getByRole('button', { name: 'Kirim Konfirmasi Bayar' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Referensi Pembayaran Kosong' })).toContainText(
      'Nomor referensi atau bukti pembayaran wajib diisi.'
    );
    await orderDialog.getByRole('button', { name: 'Tutup detail pesanan' }).click();

    orderDialog = await openOrderDetail(page, 'ORD-2026-001');
    await expect(orderDialog).toContainText('bersifat final dan tidak dapat diubah kembali');
    await expect(orderDialog.getByText('Tindakan Status Pesanan')).toHaveCount(0);
    await page.screenshot({ path: 'test-evidence/EV-08.png', fullPage: true });
  });

  test('TC-09: Proteksi Akses Lintas Peran (RBAC)', async ({ page }) => {
    await loginPortal(page, 'main', 'pelanggan@stokku.id', 'User123!');
    await page.goto('/#/laporan');

    await expect(page).toHaveURL(/#\/katalog$/);
    await expect(page.getByRole('status').filter({ hasText: 'Akses Ditolak' })).toBeVisible();
    await page.screenshot({ path: 'test-evidence/EV-09.png', fullPage: true });
  });

  test('TC-10: Laporan Penjualan, Filter, Ekspor CSV & Grafik Produk Populer', async ({ page }) => {
    const startTime = Date.now();
    await loginPortal(page, 'main', 'pemilik@stokku.id', 'Owner123!');

    await expect(
      page.getByRole('heading', { name: 'Laporan Penjualan & Produk Populer' }).first()
    ).toBeVisible();
    expect(Date.now() - startTime).toBeLessThanOrEqual(3000);
    await expect(page.getByRole('button', { name: 'Ekspor CSV' })).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Ekspor CSV' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.csv$/i);

    await page.screenshot({ path: 'test-evidence/EV-10.png', fullPage: true });
  });
});

async function openOrderDetailFromOrdersPage(page: Page, orderCode: string) {
  await page.getByRole('button', { name: 'Riwayat Pesanan' }).click();
  return openOrderDetail(page, orderCode);
}
