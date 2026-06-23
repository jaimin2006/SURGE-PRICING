const express = require('express');
const router = express.Router();
const {
  getSurgeSettings,
  upsertSurgeSettings,
  getAllOrders,
  getSurgeAnalytics
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/surge-settings', protect, adminOnly, getSurgeSettings);
router.post('/surge-settings', protect, adminOnly, upsertSurgeSettings);
router.get('/orders', protect, adminOnly, getAllOrders);
router.get('/analytics', protect, adminOnly, getSurgeAnalytics);

module.exports = router;