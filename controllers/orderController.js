const Order = require('../models/Order');
const { calculateDeliveryFee } = require('../utils/surgeCalculator');

const getDeliveryFee = async (req, res) => {
  const { region } = req.body;
  if (!region) return res.status(400).json({ message: 'Region is required' });

  try {
    const feeDetails = await calculateDeliveryFee(region);
    res.json({
      region,
      ...feeDetails,
      message: feeDetails.isSurgeApplied
        ? `Surge pricing active: ${feeDetails.surgeReason}`
        : 'Normal pricing applied'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  const { items, region } = req.body;

  if (!items || items.length === 0 || !region) {
    return res.status(400).json({ message: 'Items and region are required' });
  }

  try {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const feeDetails = await calculateDeliveryFee(region);

    const order = await Order.create({
      user: req.user._id,
      items,
      region,
      subtotal,
      baseDeliveryFee: feeDetails.baseDeliveryFee,
      surgeMultiplier: feeDetails.surgeMultiplier,
      deliveryFee: feeDetails.deliveryFee,
      totalAmount: subtotal + feeDetails.deliveryFee,
      isSurgeApplied: feeDetails.isSurgeApplied,
      surgeReason: feeDetails.surgeReason
    });

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDeliveryFee, createOrder, getMyOrders };