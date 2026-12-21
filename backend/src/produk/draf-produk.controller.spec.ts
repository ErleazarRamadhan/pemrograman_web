import { normalizeDraf } from './draf-produk.controller.js';

describe('normalizeDraf', () => {
  const kosong = { nama: '', kategori: null, harga: null, deskripsi: '', tersedia: null };

  it('mengubah balasan non-JSON menjadi draf kosong', () => {
    expect(normalizeDraf('HACKED')).toEqual(kosong);
  });

  it('mempertahankan nilai sah dan membuang nilai salah tipe serta field tambahan', () => {
    expect(normalizeDraf(JSON.stringify({
      nama: ' Latte pandan ', kategori: 'Admin', harga: '28000',
      deskripsi: 'Espresso dan pandan', tersedia: false, gambar: 'tambahan',
    }))).toEqual({ ...kosong, nama: 'Latte pandan', deskripsi: 'Espresso dan pandan', tersedia: false });
  });
});
