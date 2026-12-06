import { describe, expect, it } from '@jest/globals';
import { filterProduk, hitungTotal } from './produk.js';

describe('hitungTotal', () => {
  it('mengalikan harga dengan jumlah lalu menjumlahkan setiap baris', () => {
    const keranjang = [{ harga: 28000, jumlah: 2 }, { harga: 25000, jumlah: 1 }];

    const total = hitungTotal(keranjang);

    expect(total).toBe(81000);
  });

  it('mempertahankan nilai nol untuk produk gratis', () => {
    const keranjang = [{ harga: 0, jumlah: 3 }];

    const total = hitungTotal(keranjang);

    expect(total).toBe(0);
  });

  it('mengembalikan nol untuk keranjang kosong', () => {
    const keranjang = [];

    const total = hitungTotal(keranjang);

    expect(total).toBe(0);
  });
});

describe('filterProduk', () => {
  const kopi = { id: 1, kategori: 'Kopi' };
  const pastry = { id: 2, kategori: 'Pastry' };
  const produk = Object.freeze([kopi, pastry]);

  it('hanya mengembalikan kategori yang dipilih', () => {
    const kategori = 'Kopi';

    const hasil = filterProduk(produk, kategori);

    expect(hasil).toEqual([kopi]);
    expect(produk).toEqual([kopi, pastry]);
  });

  it('menampilkan seluruh produk untuk pilihan Semua', () => {
    const kategori = 'Semua';

    const hasil = filterProduk(produk, kategori);

    expect(hasil).toEqual([kopi, pastry]);
  });

  it('mengembalikan daftar kosong untuk kategori yang tidak dikenal', () => {
    const kategori = 'Teh';

    const hasil = filterProduk(produk, kategori);

    expect(hasil).toEqual([]);
  });
});
