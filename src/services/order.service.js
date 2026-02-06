const mongoose = require('mongoose');
const Order = require('../models/order.model');
const Transaction = require('../models/transaction.model');
const walletService = require('./wallet.service');
const fulfillmentService = require('./fulfillment.service');

class OrderService {
    async createOrder(client_id, amount) {
        let session = null;
        try {
            session = await mongoose.startSession();
            session.startTransaction();
        } catch (err) {
            session = null;
        }

        let order;
        try {
            // 1. Create order
            const createdOrders = await Order.create([{
                client_id,
                amount,
                status: 'created'
            }], session ? { session } : {});
            order = createdOrders[0];

            // 2. Deduct from wallet
            await walletService.debitWallet(client_id, amount, order._id.toString(), session);

            // 3. Update ledger entry to type 'order'
            await Transaction.findOneAndUpdate(
                { reference_id: order._id.toString(), client_id },
                { type: 'order' },
                session ? { session } : {}
            );

            if (session) await session.commitTransaction();
        } catch (error) {
            if (session) await session.abortTransaction();
            console.error('Order Creation Error:', error.message);
            throw error;
        } finally {
            if (session) session.endSession();
        }

        // 4. Fulfillment
        try {
            const fulfillment = await fulfillmentService.callFulfillment(client_id, order._id);

            if (fulfillment.success) {
                order.status = 'fulfilled';
                order.fulfillment_id = fulfillment.fulfillment_id;
            } else {
                order.status = 'failed';
                await this.compensateRefund(client_id, amount, order._id.toString());
            }

            await order.save();
            return order;
        } catch (error) {
            order.status = 'failed';
            await order.save();
            await this.compensateRefund(client_id, amount, order._id.toString());
            return order;
        }
    }

    async compensateRefund(client_id, amount, order_id) {
        try {
            await walletService.creditWallet(client_id, amount, `refund_${order_id}`);
        } catch (err) {
            console.error('Compensation failed:', err.message);
        }
    }

    async getOrderDetails(order_id, client_id) {
        const order = await Order.findOne({ _id: order_id, client_id });
        if (!order) throw new Error('Order not found or unauthorized');
        return order;
    }
}

module.exports = new OrderService();
