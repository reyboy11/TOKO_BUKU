const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const bukuController = require('../controllers/bukuController');

router.get('/', bukuController.home);

router.get('/login', authController.loginForm);
router.post('/login', authController.loginProcess);
router.get('/logout', authController.logout);

router.get('/register', authController.registerForm);
router.post('/register', authController.registerProcess);

router.get('/profile', authController.isLoggedIn, authController.profileForm);
router.post('/profile', authController.isLoggedIn, authController.profileUpdate);

module.exports = router;
