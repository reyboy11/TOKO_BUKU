const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authController = require('../controllers/authController');

router.get('/', authController.isLoggedIn, authController.isAdmin, adminController.index);
router.post('/toggle-promo/:id', authController.isLoggedIn, authController.isAdmin, adminController.togglePromo);
router.post('/update-stock/:id', authController.isLoggedIn, authController.isAdmin, adminController.updateStock);

module.exports = router;
