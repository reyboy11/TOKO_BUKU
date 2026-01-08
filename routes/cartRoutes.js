const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

router.post('/add/:id', cartController.add);
router.get('/', cartController.view);
router.post('/update/:id', cartController.update);
router.get('/remove/:id', cartController.remove);
router.post('/checkout', cartController.checkout);

module.exports = router;
