const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true }
    }
  ],
  region: { type: String, required: true },
  subtotal: { type: Number, required: true },
  baseDeliveryFee: { type: Number, required: true },
  surgeMultiplier: { type: Number, default: 1.0 },
  deliveryFee: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  isSurgeApplied: { type: Boolean, default: false },
  surgeReason: { type: String },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'delivered', 'cancelled'],
    default: 'pending'
  },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);