const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const authenticateToken = require('../middleware/auth');

const router = express.Router();
const uploadsDir = path.resolve(__dirname, '../../frontend/public/uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeBaseName = path
      .basename(file.originalname, extension)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'image';

    cb(null, `${Date.now()}-${safeBaseName || 'upload'}${extension}`);
  },
});

const imageUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }

    cb(null, true);
  },
});

const audioUpload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedAudioTypes = new Set([
      'audio/mpeg',
      'audio/mp3',
      'audio/mp4',
      'audio/wav',
      'audio/x-wav',
      'audio/aac',
      'audio/ogg',
      'audio/webm',
      'audio/x-m4a'
    ]);

    if (!file.mimetype.startsWith('audio/') && !allowedAudioTypes.has(file.mimetype)) {
      cb(new Error('Only audio files are allowed'));
      return;
    }

    cb(null, true);
  },
});

router.post('/image', authenticateToken, (req, res) => {
  imageUpload.single('image')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    res.status(201).json({
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
    });
  });
});

router.post('/audio', authenticateToken, (req, res) => {
  audioUpload.single('audio')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No audio uploaded' });
    }

    res.status(201).json({
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
    });
  });
});

module.exports = router;
