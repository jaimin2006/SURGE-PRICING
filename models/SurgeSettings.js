const mongoose = require('mongoose');

const surgeSettingsSchema = new mongoose.Schema({
  peakHours: [
    {
      startHour: { type: Number, required: true },
      endHour: { type: Number, required: true },
      multiplier: { type: Number, required: true, default: 1.5 },
      label: { type: String }
    }
  ],
  highDemandThreshold: { type: Number, default: 50 },
  highDemandMultiplier: { type: Number, default: 1.8 },
  baseDeliveryFee: { type: Number, default: 30 },
  maxSurgeMultiplier: { type: Number, default: 3.0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('SurgeSettings', surgeSettingsSchema);