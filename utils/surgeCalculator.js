const SurgeSettings = require('../models/SurgeSettings');
const Order = require('../models/Order');

const getCurrentDemand = async (region) => {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const count = await Order.countDocuments({
    region,
    createdAt: { $gte: oneHourAgo }
  });
  return count;
};

const calculateDeliveryFee = async (region) => {
  const settings = await SurgeSettings.findOne({ isActive: true });

  if (!settings) {
    return {
      baseDeliveryFee: 30,
      surgeMultiplier: 1.0,
      deliveryFee: 30,
      isSurgeApplied: false,
      surgeReason: null
    };
  }

  const currentHour = new Date().getHours();
  let surgeMultiplier = 1.0;
  let surgeReason = null;

  for (const peak of settings.peakHours) {
    if (currentHour >= peak.startHour && currentHour < peak.endHour) {
      if (peak.multiplier > surgeMultiplier) {
        surgeMultiplier = peak.multiplier;
        surgeReason = `Peak Hours - ${peak.label || `${peak.startHour}:00-${peak.endHour}:00`}`;
      }
    }
  }

  const currentDemand = await getCurrentDemand(region);
  if (currentDemand >= settings.highDemandThreshold) {
    if (settings.highDemandMultiplier > surgeMultiplier) {
      surgeMultiplier = settings.highDemandMultiplier;
      surgeReason = `High Demand (${currentDemand} orders/hr in ${region})`;
    }
  }

  surgeMultiplier = Math.min(surgeMultiplier, settings.maxSurgeMultiplier);

  const deliveryFee = parseFloat((settings.baseDeliveryFee * surgeMultiplier).toFixed(2));

  return {
    baseDeliveryFee: settings.baseDeliveryFee,
    surgeMultiplier,
    deliveryFee,
    isSurgeApplied: surgeMultiplier > 1.0,
    surgeReason
  };
};

module.exports = { calculateDeliveryFee };