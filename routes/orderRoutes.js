const express = require('express');
const router = express.Router();
const { getDeliveryFee, createOrder, getMyOrders } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

router.post('/calculate-delivery-fee', protect, getDeliveryFee);
router.post('/create', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);

module.exports = router;