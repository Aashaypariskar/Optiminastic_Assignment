const mongoose = require('mongoose');
const Wallet = require('../models/wallet.model');
const Transaction = require('../models/transaction.model');

class WalletService {
    /**
     * Get wallet balance for a client
     */
    async getBalance(client_id) {
        const wallet = await Wallet.findOne({ client_id });
        return wallet ? wallet.balance : 0;
    }

    /**
     * Credit wallet balance
     */
    async creditWallet(client_id, amount, reference_id, session = null) {
        if (amount <= 0) throw new Error('Credit amount must be positive');

        const opts = session ? { session } : {};

        // Find or create wallet
        let wallet = await Wallet.findOne({ client_id }).session(session);

        if (!wallet) {
            [wallet] = await Wallet.create([{ client_id, balance: amount }], opts);
        } else {
            wallet.balance += amount;
            await wallet.save(opts);
        }

        // Log ledger entry
        await Transaction.create([{
            client_id,
            type: 'credit',
            amount,
            balance_after: wallet.balance,
            reference_id
        }], opts);

        return wallet;
    }

    /**
     * Debit wallet balance
     */
    async debitWallet(client_id, amount, reference_id, session = null) {
        if (amount <= 0) throw new Error('Debit amount must be positive');

        const wallet = await Wallet.findOne({ client_id }).session(session);

        if (!wallet) {
            throw new Error('Wallet not found');
        }

        if (wallet.balance < amount) {
            throw new Error('Insufficient funds');
        }

        wallet.balance -= amount;
        await wallet.save({ session });

        // Log ledger entry
        await Transaction.create([{
            client_id,
            type: 'debit',
            amount,
            balance_after: wallet.balance,
            reference_id
        }], { session });

        return wallet;
    }
}

module.exports = new WalletService();
