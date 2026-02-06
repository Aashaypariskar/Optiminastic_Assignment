const mongoose = require('mongoose');
const Order = require('../models/order.model');
const Transaction = require('../models/transaction.model');
const walletService = require('./wallet.service');
const fulfillmentService = require('./fulfillment.service');

class OrderService {
    /**
     * Helper to start a session safely.
     * Standalone MongoDB instances do not support sessions or transactions.
     */
    async _getSafeSession() {
        try {
            const client = mongoose.connection?.client;
            if (!client) return null;

            // In Mongoose/MongoDB driver 4.x+, the topology type is the most reliable check
            const topologyType = client.topology?.description?.type ||
                client.topology?.s?.description?.type;

            // Transasctions require ReplicaSet or Sharded topology
            const supportsTransactions = topologyType &&
                (topologyType.includes('ReplicaSet') || topologyType === 'Sharded');

            if (!supportsTransactions) {
                console.log(`[DB] Standalone topology (${topologyType}) detected. Bypassing transactions.`);
                return null;
            }

            const session = await mongoose.startSession();
            session.startTransaction();
            return session;
        } catch (err) {
            console.warn('[DB] Failed to start session:', err.message);
            return null;
        }
    }

    async createOrder(client_id, amount) {
        let session = await this._getSafeSession();

        let order;
        try {
            const orderData = {
                client_id,
                amount,
                status: 'created'
            };

            // 1. Create order
            if (session) {
                const createdOrders = await Order.create([orderData], { session });
                order = createdOrders[0];
            } else {
                order = await Order.create(orderData);
            }

            // 2. Deduct from wallet
            await walletService.debitWallet(client_id, amount, order._id.toString(), session);

            // 3. Update ledger entry to type 'order'
            const query = { reference_id: order._id.toString(), client_id };
            const update = { type: 'order' };
            const options = session ? { session, new: true } : { new: true };

            await Transaction.findOneAndUpdate(query, update, options);

            if (session) await session.commitTransaction();
        } catch (error) {
            if (session) await session.abortTransaction();
            console.error('Order Creation Error:', error.message);
            throw error;
        } finally {
            if (session) session.endSession();
        }

        // 4. Fulfillment (Outside transaction)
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
            console.error('Fulfillment error:', error.message);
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
