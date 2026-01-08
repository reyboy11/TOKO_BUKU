const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');

router.get('/', ordersController.list);
router.get('/delete/:id', ordersController.delete);
router.post('/pay/:id', ordersController.pay);

module.exports = router;
