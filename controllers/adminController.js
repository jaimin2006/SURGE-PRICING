const SurgeSettings = require('../models/SurgeSettings');
const Order = require('../models/Order');

const getSurgeSettings = async (req, res) => {
  try {
    const settings = await SurgeSettings.findOne({ isActive: true });
    if (!settings) return res.status(404).json({ message: 'No surge settings found' });
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const upsertSurgeSettings = async (req, res) => {
  const { peakHours, highDemandThreshold, highDemandMultiplier, baseDeliveryFee, maxSurgeMultiplier } = req.body;

  try {
    await SurgeSettings.updateMany({}, { isActive: false });

    const settings = await SurgeSettings.create({
      peakHours,
      highDemandThreshold,
      highDemandMultiplier,
      baseDeliveryFee,
      maxSurgeMultiplier,
      isActive: true
    });

    res.status(201).json({ message: 'Surge settings saved successfully', settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSurgeAnalytics = async (req, res) => {
  try {
    const total = await Order.countDocuments();
    const surgeOrders = await Order.countDocuments({ isSurgeApplied: true });
    const revenueData = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalDeliveryFees: { $sum: '$deliveryFee' },
          avgSurgeMultiplier: { $avg: '$surgeMultiplier' }
        }
      }
    ]);

    res.json({
      totalOrders: total,
      surgeOrders,
      normalOrders: total - surgeOrders,
      surgePercentage: total > 0 ? ((surgeOrders / total) * 100).toFixed(1) + '%' : '0%',
      ...(revenueData[0] || {})
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getSurgeSettings, upsertSurgeSettings, getAllOrders, getSurgeAnalytics };