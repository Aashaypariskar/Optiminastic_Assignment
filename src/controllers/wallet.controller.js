const walletService = require('../services/wallet.service');

const getBalance = async (req, res, next) => {
    try {
        const client_id = req.client_id;
        const balance = await walletService.getBalance(client_id);
        res.status(200).json({ client_id, balance });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getBalance
};
