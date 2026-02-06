const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    client_id: {
        type: String,
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: ['credit', 'debit', 'order'],
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    balance_after: {
        type: Number,
        required: true,
    },
    reference_id: {
        type: String,
        required: true,
    }
}, {
    timestamps: { createdAt: 'created_at', updatedAt: false }
});

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
