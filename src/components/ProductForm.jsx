import React, { useState } from 'react';

const kosong = { nama: '', kategori: 'Kopi', harga: '', deskripsi: '', tersedia: true };

export default function ProductForm({ awal, onSimpan, onBatal, error, onDraf }) {
  const [form, setForm] = useState(awal ? { ...kosong, ...awal } : kosong);
  const [catatan, setCatatan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesanDraf, setPesanDraf] = useState('');
  const [errorDraf, setErrorDraf] = useState('');

  async function buatDraf(event) {
    event.preventDefault();
    setMemuat(true);
    setPesanDraf('');
    setErrorDraf('');
    try {
      const draf = await onDraf(catatan.trim());
      setForm(draf);
      setPesanDraf('Periksa draf AI, lengkapi kolom kosong, lalu tekan Tambah untuk menyimpan.');
    } catch (err) {
      setErrorDraf(err.message);
    } finally {
      setMemuat(false);
    }
  }

  const ubah = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: name === 'tersedia' ? value === 'true' : value });
  };

  async function submit(event) {
    event.preventDefault();
    setMenyimpan(true);
    const berhasil = await onSimpan({
      nama: form.nama,
      kategori: form.kategori,
      harga: Number(form.harga),
      deskripsi: form.deskripsi,
      tersedia: form.tersedia,
    });
    setMenyimpan(false);
    if (berhasil && !awal) {
      setForm(kosong);
      setCatatan('');
      setPesanDraf('');
      setErrorDraf('');
    }
  }

  return <section className="py-5 bg-soft" id="tambah-produk"><div className="container"><div className="row justify-content-center"><div className="col-lg-8">
    <div className="mb-4"><h2 className="mb-1">{awal ? 'Ubah menu' : 'Tambah menu'}</h2><p className="text-secondary mb-0">{awal ? `Mengubah: ${awal.nama}` : 'Masukkan menu baru ke katalog NISCALA.'}</p></div>
    {!awal && <form className="mb-3" onSubmit={buatDraf}>
      <label className="form-label" htmlFor="catatan-menu">Catatan menu untuk AI</label>
      <textarea className="form-control" id="catatan-menu" rows="2" required minLength={3} maxLength={1000}
        placeholder="Contoh: Latte pandan, kopi, Rp28.000, espresso dengan susu dan pandan, tersedia"
        value={catatan} onChange={(event) => setCatatan(event.target.value)} disabled={memuat || menyimpan} />
      <p className="form-text">Catatan akan dikirim ke Groq. Hindari data pribadi.</p>
      <button className="btn btn-outline-primary" type="submit" disabled={memuat || menyimpan}>
        {memuat ? 'Membuat draf…' : 'Buat draf AI'}
      </button>
      {errorDraf && <p className="alert alert-danger mt-2" role="alert">{errorDraf}</p>}
      {pesanDraf && <p className="alert alert-info mt-2" role="status">{pesanDraf}</p>}
    </form>}
    <form className="card border-0 shadow-sm" onSubmit={submit}><div className="card-body p-4">
      {error && <p className="alert alert-danger">{error}</p>}
      <fieldset disabled={memuat || menyimpan}>
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nama">Nama menu</label><input className="form-control" id="nama" name="nama" value={form.nama} onChange={ubah} required maxLength="60" /></div>
        <div className="col-md-6"><label className="form-label" htmlFor="kategori">Kategori</label><select className="form-select" id="kategori" name="kategori" value={form.kategori ?? ''} onChange={ubah} required><option value="" disabled>Pilih kategori</option><option>Kopi</option><option>Pastry</option></select></div>
        <div className="col-md-6"><label className="form-label" htmlFor="harga">Harga (Rp)</label><input className="form-control" id="harga" name="harga" type="number" min="1000" max="2147483647" value={form.harga ?? ''} onChange={ubah} required /></div>
        <div className="col-md-6"><label className="form-label" htmlFor="tersedia">Ketersediaan di katalog</label><select className="form-select" id="tersedia" name="tersedia" value={form.tersedia == null ? '' : String(form.tersedia)} onChange={ubah} required><option value="" disabled>Pilih ketersediaan</option><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></div>
        <div className="col-12"><label className="form-label" htmlFor="deskripsi">Deskripsi</label><textarea className="form-control" id="deskripsi" name="deskripsi" rows="2" value={form.deskripsi} onChange={ubah} required maxLength="180" /></div>
      </div>
      <div className="d-flex gap-2 mt-3"><button className="btn btn-primary" type="submit">{awal ? 'Simpan perubahan' : 'Tambah'}</button>{awal && <button className="btn btn-outline-secondary" type="button" onClick={onBatal}>Batal</button>}</div>
      </fieldset>
    </div></form>
  </div></div></div></section>;
}
