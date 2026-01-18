CREATE TABLE barang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_barang VARCHAR(150),
  lokasi VARCHAR(150),
  foto VARCHAR(255),
  status ENUM('pending','done') DEFAULT 'pending',

  -- data verifikasi (rahasia penemu)
  v_warna VARCHAR(100),
  v_ciri TEXT,
  v_isi TEXT,
  v_tanggal VARCHAR(50),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE klaim (
  id INT AUTO_INCREMENT PRIMARY KEY,
  barang_id INT,

  warna VARCHAR(100),
  ciri TEXT,
  isi TEXT,
  tanggal VARCHAR(50),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (barang_id) REFERENCES barang(id)
    ON DELETE CASCADE
);

