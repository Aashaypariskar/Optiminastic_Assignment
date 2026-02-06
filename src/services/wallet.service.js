const mongoose = require('mongoose');
const Wallet = require('../models/wallet.model');
const Transaction = require('../models/transaction.model');

class WalletService {
    async getBalance(client_id) {
        const wallet = await Wallet.findOne({ client_id });
        return wallet ? wallet.balance : 0;
    }

    async creditWallet(client_id, amount, reference_id, session = null) {
        if (amount <= 0) throw new Error('Credit amount must be positive');

        let wallet = await Wallet.findOne({ client_id }).session(session);

        if (!wallet) {
            const created = await Wallet.create([{ client_id, balance: amount }], session ? { session } : {});
            wallet = created[0];
        } else {
            wallet.balance += amount;
            await wallet.save(session ? { session } : {});
        }

        await Transaction.create([{
            client_id,
            type: 'credit',
            amount,
            balance_after: wallet.balance,
            reference_id
        }], session ? { session } : {});

        return wallet;
    }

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
        await wallet.save(session ? { session } : {});

        await Transaction.create([{
            client_id,
            type: 'debit',
            amount,
            balance_after: wallet.balance,
            reference_id
        }], session ? { session } : {});

        return wallet;
    }
}

module.exports = new WalletService();
