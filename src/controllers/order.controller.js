const orderService = require('../services/order.service');

const createOrder = async (req, res, next) => {
    try {
        const { amount } = req.body;
        const client_id = req.client_id;

        const order = await orderService.createOrder(client_id, amount);

        res.status(201).json(order);
    } catch (err) {
        if (err.message === 'Insufficient funds') err.status = 400;
        next(err);
    }
};

const getOrderDetails = async (req, res, next) => {
    try {
        const { order_id } = req.params;
        const client_id = req.client_id;

        const order = await orderService.getOrderDetails(order_id, client_id);
        res.status(200).json(order);
    } catch (err) {
        if (err.message === 'Order not found or unauthorized') err.status = 404;
        next(err);
    }
};

module.exports = {
    createOrder,
    getOrderDetails
};
