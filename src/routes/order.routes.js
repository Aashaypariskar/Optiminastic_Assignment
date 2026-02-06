const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const authMiddleware = require('../middleware/auth');
const { validate, createOrderSchema } = require('../middleware/validator');

router.use(authMiddleware);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/:order_id', orderController.getOrderDetails);

module.exports = router;
