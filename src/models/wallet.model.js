const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
    client_id: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    balance: {
        type: Number,
        required: true,
        default: 0,
        min: [0, 'Balance cannot be negative'],
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;
