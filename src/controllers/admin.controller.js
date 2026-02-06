const walletService = require('../services/wallet.service');

const creditWallet = async (req, res, next) => {
    try {
        const { client_id, amount } = req.body;
        const wallet = await walletService.creditWallet(client_id, amount, 'admin_credit_' + Date.now());
        res.status(200).json({
            message: 'Wallet credited successfully',
            client_id: wallet.client_id,
            balance: wallet.balance
        });
    } catch (err) {
        next(err);
    }
};

const debitWallet = async (req, res, next) => {
    try {
        const { client_id, amount } = req.body;
        const wallet = await walletService.debitWallet(client_id, amount, 'admin_debit_' + Date.now());
        res.status(200).json({
            message: 'Wallet debited successfully',
            client_id: wallet.client_id,
            balance: wallet.balance
        });
    } catch (err) {
        // Map service errors to status codes if needed
        if (err.message === 'Insufficient funds') err.status = 400;
        if (err.message === 'Wallet not found') err.status = 404;
        next(err);
    }
};

module.exports = {
    creditWallet,
    debitWallet
};
