import { jest } from '@jest/globals';
import { DrafProdukController, normalizeDraf } from './draf-produk.controller.js';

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

describe('DrafProdukController', () => {
  it('mengirim JSON ke GPT-OSS dan menolak draf kosong', async () => {
    const env = { ...process.env, GROQ_API_KEY: 'test', GROQ_MODEL: '' };
    const vars = jest.replaceProperty(process, 'env', env);
    const fetchMock = jest.spyOn(globalThis, 'fetch');
    try {
      const data = { nama: 'Kopi Susu Pandan', harga: 28000, tersedia: true };
      const input = { catatan: 'Kopi Susu Pandan Rp28.000 tersedia' };
      const controller = new DrafProdukController();
      fetchMock.mockResolvedValueOnce(Response.json({
        choices: [{ message: { content: JSON.stringify(data) } }],
      }));
      await expect(controller.buat(input)).resolves.toMatchObject(data);
      expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toMatchObject({
        model: 'openai/gpt-oss-20b', response_format: { type: 'json_object' },
      });
      fetchMock.mockResolvedValueOnce(Response.json({ choices: [] }));
      await expect(controller.buat(input)).rejects.toMatchObject({ status: 502 });
    } finally {
      fetchMock.mockRestore();
      vars.restore();
    }
  });
});
