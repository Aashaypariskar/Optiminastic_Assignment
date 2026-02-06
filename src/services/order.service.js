const mongoose = require('mongoose');
const Order = require('../models/order.model');
const walletService = require('./wallet.service');
const fulfillmentService = require('./fulfillment.service');

class OrderService {
    /**
     * Create an order with atomic wallet deduction
     */
    async createOrder(client_id, amount) {
        const session = await mongoose.startSession();
        session.startTransaction();

        let order;
        try {
            // 1. Create order record (status: created)
            [order] = await Order.create([{
                client_id,
                amount,
                status: 'created'
            }], { session });

            // 2. Deduct from wallet atomically
            // This will throw if insufficient funds or wallet missing
            await walletService.debitWallet(client_id, amount, order._id.toString(), session);

            // 3. Log ledger entry for order (already handled inside debitWallet but type is 'debit')
            // Requirement says type should be 'order' for order-related deductions.
            // Let's refine the ledger entry in a real scenario, but for now debitWallet logs it.
            // If we want 'order' type, we could pass type to debitWallet or update it here.

            // Update the transaction type to 'order'
            const Transaction = require('../models/transaction.model');
            await Transaction.findOneAndUpdate(
                { reference_id: order._id.toString(), client_id },
                { type: 'order' }
            ).session(session);

            await session.commitTransaction();
        } catch (error) {
            await session.abortTransaction();
            throw error;
        } finally {
            session.endSession();
        }

        // 4. Call Fulfillment API (outside transaction to avoid long-held locks)
        try {
            const fulfillment = await fulfillmentService.callFulfillment(client_id, order._id);

            if (fulfillment.success) {
                order.status = 'fulfilled';
                order.fulfillment_id = fulfillment.fulfillment_id;
            } else {
                order.status = 'failed';
                // Handle compensation: refund wallet if fulfillment fails after retries
                await this.compensateRefund(client_id, amount, order._id.toString());
            }

            await order.save();
            return order;
        } catch (error) {
            console.error('Unexpected error in fulfillment flow:', error.message);
            order.status = 'failed';
            await order.save();
            // Refund if unexpected error occurs after wallet was already debited
            await this.compensateRefund(client_id, amount, order._id.toString());
            return order;
        }
    }

    /**
     * Handle refund if fulfillment fails
     */
    async compensateRefund(client_id, amount, order_id) {
        console.log(`Compensating refund for client ${client_id}, order ${order_id}`);
        try {
            await walletService.creditWallet(client_id, amount, `refund_${order_id}`);
        } catch (refundError) {
            console.error('CRITICAL: Refund compensation failed!', refundError.message);
            // In production, this would go into a DLQ or be flagged for manual intervention
        }
    }

    /**
     * Get order details
     */
    async getOrderDetails(order_id, client_id) {
        const order = await Order.findOne({ _id: order_id, client_id });
        if (!order) throw new Error('Order not found or unauthorized');
        return order;
    }
}

module.exports = new OrderService();
