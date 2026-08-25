// server.js — versi 100% GRATIS
//
// Bedanya dengan versi biasa: video TIDAK disimpan di disk server (yang gampang hilang
// kalau host gratisnya tidak punya storage permanen), tapi langsung diupload ke Cloudinary
// (layanan penyimpanan media dengan kuota gratis ±25GB/bulan, selamanya, tanpa kartu kredit).
// Judul, deskripsi, dan jumlah tontonan disimpan sebagai "metadata" di Cloudinary juga,
// jadi TIDAK PERLU database terpisah yang bisa expired di hosting gratis.

require('dotenv').config();
const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const FOLDER = 'videoku';

// Upload disimpan sementara di memori (bukan disk), lalu langsung dikirim ke Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB per video, aman untuk kuota gratis
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('video/')) return cb(new Error('Hanya file video yang diperbolehkan'));
    cb(null, true);
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Helper: encode/decode metadata supaya aman disimpan di Cloudinary "context" ----------
function encodeMeta(str) {
  return Buffer.from(str || '', 'utf-8').toString('base64');
}
function decodeMeta(str) {
  try { return Buffer.from(str || '', 'base64').toString('utf-8'); } catch { return ''; }
}

// ---------- API: Upload video ----------
app.post('/api/videos', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'File video tidak ditemukan' });
    const { title, description, uploader } = req.body;
    if (!title || title.trim() === '') return res.status(400).json({ error: 'Judul wajib diisi' });

    const contextStr =
      `title=${encodeMeta(title.trim())}|` +
      `description=${encodeMeta(description || '')}|` +
      `uploader=${encodeMeta(uploader || 'Anonim')}|` +
      `views=0|` +
      `created_at=${Date.now()}`;

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          folder: FOLDER,
          tags: ['videoku'],
          context: contextStr
        },
        (err, result) => (err ? reject(err) : resolve(result))
      );
      stream.end(req.file.buffer);
    });

    res.json({ success: true, id: result.public_id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Upload gagal: ' + err.message });
  }
});

function parseResource(r) {
  const ctx = (r.context && r.context.custom) || {};
  return {
    id: r.public_id,
    title: decodeMeta(ctx.title),
    description: decodeMeta(ctx.description),
    uploader: decodeMeta(ctx.uploader),
    views: parseInt(ctx.views || '0', 10),
    created_at: ctx.created_at ? new Date(parseInt(ctx.created_at, 10)).toISOString() : r.created_at,
    url: r.secure_url
  };
}

// ---------- API: List semua video ----------
app.get('/api/videos', async (req, res) => {
  try {
    const result = await cloudinary.api.resources_by_tag('videoku', {
      resource_type: 'video',
      context: true,
      max_results: 100
    });
    const videos = result.resources.map(parseResource)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal mengambil daftar video' });
  }
});

// ---------- API: Detail 1 video + tambah view count ----------
app.get('/api/videos/:id(*)', async (req, res) => {
  try {
    const publicId = req.params.id;
    const r = await cloudinary.api.resource(publicId, { resource_type: 'video', context: true });
    const video = parseResource(r);
    video.views += 1;

    const newContextStr =
      `title=${encodeMeta(video.title)}|` +
      `description=${encodeMeta(video.description)}|` +
      `uploader=${encodeMeta(video.uploader)}|` +
      `views=${video.views}|` +
      `created_at=${new Date(video.created_at).getTime()}`;

    // Update jumlah views (tidak perlu ditunggu, biar halaman cepat dimuat)
    cloudinary.uploader.explicit(publicId, {
      type: 'upload',
      resource_type: 'video',
      context: newContextStr
    }).catch(e => console.error('Gagal update views:', e.message));

    res.json(video);
  } catch (err) {
    console.error(err);
    res.status(404).json({ error: 'Video tidak ditemukan' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
