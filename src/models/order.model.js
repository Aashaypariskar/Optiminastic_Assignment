const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    client_id: {
        type: String,
        required: true,
        index: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ['created', 'failed', 'fulfilled'],
        default: 'created',
    },
    fulfillment_id: {
        type: String,
        default: null,
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
