const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// =======================
// SERVE FILE FRONTEND
// =======================
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =======================
// ROUTE HALAMAN UTAMA
// =======================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// =======================
// KONEKSI DATABASE
// =======================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "foundme"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected");
});

// =======================
// BIKIN FOLDER UPLOADS
// =======================
const uploadPath = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

// =======================
// MULTER STORAGE
// =======================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

/* =====================================================
   API TAMBAH BARANG + DATA VERIFIKASI (KUESIONER)
   ===================================================== */
app.post("/api/add", upload.single("foto"), (req, res) => {
  const {
    nama_barang,
    lokasi,
    v_warna,
    v_ciri,
    v_isi,
    v_tanggal
  } = req.body;

  const foto = req.file ? req.file.filename : null;

  const sql = `
    INSERT INTO barang 
    (nama_barang, lokasi, foto, status, v_warna, v_ciri, v_isi, v_tanggal)
    VALUES (?, ?, ?, 'pending', ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [nama_barang, lokasi, foto, v_warna, v_ciri, v_isi, v_tanggal],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Barang berhasil ditambahkan" });
    }
  );
});

/* =======================
   API GET SEMUA BARANG
   ======================= */
app.get("/api/barang", (req, res) => {
  db.query("SELECT * FROM barang ORDER BY id DESC", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

/* =====================================================
   API KLAIM BARANG (ISI KUESIONER OLEH PEMILIK)
   ===================================================== */
app.post("/api/klaim/:id", (req, res) => {
  const { id } = req.params;
  const { warna, ciri, isi, tanggal } = req.body;

  const sql = `
    INSERT INTO klaim 
    (barang_id, warna, ciri, isi, tanggal)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [id, warna, ciri, isi, tanggal], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Klaim berhasil dikirim" });
  });
});

/* =======================
   API LIHAT KLAIM BARANG
   ======================= */
app.get("/api/klaim/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM klaim WHERE barang_id = ?",
    [id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

/* =======================
   API TANDAI BARANG SELESAI
   ======================= */
app.put("/api/selesai/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE barang SET status='done' WHERE id=?",
    [id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Barang ditandai selesai" });
    }
  );
});

// =======================
// JALANKAN SERVER
// =======================
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
