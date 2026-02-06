const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { validate, creditDebitSchema } = require('../middleware/validator');

router.post('/wallet/credit', validate(creditDebitSchema), adminController.creditWallet);
router.post('/wallet/debit', validate(creditDebitSchema), adminController.debitWallet);

module.exports = router;
