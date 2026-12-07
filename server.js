const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
// Mengatur folder 'public' agar bisa diakses sebagai halaman web
app.use(express.static(path.join(__dirname, 'public'))); 

// ==========================================
// SIMULASI DATABASE CLOUD (Sementara)
// Nanti di Tahap 4, ini akan diganti dengan koneksi ke Supabase / MySQL
// ==========================================
let produk = [
    { id: 1, nama: "Kemeja Flanel Lengan Panjang", harga: 150000, stok: 10, gambar: "https://images.unsplash.com/photo-1596755094514-f87e32f6b717?w=400&q=80" },
    { id: 2, nama: "Kaos Polos Hitam Premium", harga: 75000, stok: 20, gambar: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80" },
    { id: 3, nama: "Jaket Denim Vintage", harga: 250000, stok: 5, gambar: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400&q=80" }
];

let pesanan = []; // Menyimpan riwayat transaksi

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. Ambil semua produk (Digunakan oleh Pembeli & Admin)
app.get('/api/produk', (req, res) => {
    res.json(produk);
});

// 2. Tambah produk baru (Digunakan oleh Admin)
app.post('/api/produk', (req, res) => {
    const { nama, harga, stok } = req.body;
    
    // Membuat ID baru secara otomatis
    const newId = produk.length > 0 ? Math.max(...produk.map(p => p.id)) + 1 : 1;
    
    const newProduk = {
        id: newId,
        nama: nama,
        harga: parseInt(harga),
        stok: parseInt(stok),
        gambar: "https://via.placeholder.com/400" // Gambar default
    };
    
    produk.push(newProduk);
    res.status(201).json({ message: "Produk berhasil ditambahkan", data: newProduk });
});

// 3. Proses Checkout/Transaksi (Digunakan oleh Pembeli)
app.post('/api/checkout', (req, res) => {
    const { cart } = req.body;
    
    if (!cart || cart.length === 0) {
        return res.status(400).json({ message: "Keranjang belanja kosong" });
    }

    let totalHarga = 0;

    // Proses pengurangan stok
    cart.forEach(item => {
        const prod = produk.find(p => p.id === item.id);
        if (prod) {
            prod.stok -= item.qty; // Kurangi stok
            totalHarga += prod.harga * item.qty; // Hitung total
        }
    });

    const newOrder = { 
        id_pesanan: pesanan.length + 1, 
        tanggal: new Date().toISOString(), 
        items: cart, 
        total: totalHarga 
    };
    pesanan.push(newOrder);
    
    res.status(200).json({ message: "Transaksi Berhasil!", order: newOrder });
});

// ==========================================
// JALANKAN SERVER
// ==========================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`Server berjalan di: http://localhost:${PORT}`);
    console.log(`Halaman Pembeli   : http://localhost:${PORT}`);
    console.log(`Halaman Admin     : http://localhost:${PORT}/admin.html`);
    console.log(`=================================================`);
});