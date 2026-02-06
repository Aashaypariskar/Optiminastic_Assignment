const express = require('express');
const router = express.Router();
const walletController = require('../controllers/wallet.controller');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/balance', walletController.getBalance);

module.exports = router;
