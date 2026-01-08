
const express = require('express');
const router = express.Router();
const bukuController = require('../controllers/bukuController');
const authController = require('../controllers/authController');
const upload = require('../config/multer');

// Routes admin / protected - HARUS SEBELUM /:id agar tidak tercatch
router.get('/create', bukuController.authCheck, authController.isAdmin, bukuController.create);
router.post('/store', bukuController.authCheck, authController.isAdmin, upload.single('image'), bukuController.store);
router.get('/edit/:id', bukuController.authCheck, authController.isAdmin, bukuController.edit);
router.post('/update/:id', bukuController.authCheck, authController.isAdmin, upload.single('image'), bukuController.update);
router.get('/delete/:id', bukuController.authCheck, authController.isAdmin, bukuController.delete);

// Membeli buku (harus login)
router.post('/buy/:id', bukuController.authCheck, bukuController.buy);

// Public: lihat daftar buku
router.get('/', bukuController.index);

// Public: lihat detail buku - PALING AKHIR
router.get('/:id', bukuController.detail);

module.exports = router;
