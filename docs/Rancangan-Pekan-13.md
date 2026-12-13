# Rancangan Pekan 13 — Draf menu NISCALA

```mermaid
sequenceDiagram
    participant F as Frontend React (browser)
    participant B as Backend NestJS (tepercaya)
    participant G as Groq (pihak ketiga)
    F->>B: POST /produk/draf-ai dengan JWT dan catatan menu (batas browser/server)
    B->>B: Verifikasi JWT dan validasi DTO
    B->>G: Kirim catatan dan skema melalui HTTPS (batas server/provider)
    G-->>B: Balasan model belum tepercaya
    B->>B: Validasi setiap field dan terapkan fallback
    B-->>F: Draf terstruktur untuk ditinjau
    Note over F,B: Klik Tambah mengirim POST /produk terpisah untuk menyimpan ke PostgreSQL
```

Admin bisa memasukkan catatan seperti “Latte pandan, kopi, Rp28.000, espresso dengan susu dan pandan, tersedia”. Endpoint mengembalikan nama, kategori, harga, deskripsi, dan status tersedia. Harga, kategori, dan status yang tidak valid menjadi `null` untuk diperiksa. Nama dan deskripsi yang tidak valid menjadi teks kosong. Form tetap memakai validasi penyimpanan produk yang sudah ada.

`GROQ_API_KEY` disimpan di `backend/.env` dan dibaca oleh backend saat memanggil Groq untuk `POST /produk/draf-ai`. Key dikirim sebagai header Authorization kepada Groq. JWT hanya digunakan di batas browser ke backend. Draf berada di form sampai admin memeriksa dan menekan Tambah.
