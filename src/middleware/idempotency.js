const mongoose = require('mongoose');

const idempotencySchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    response: { type: Object },
    status: { type: Number },
    createdAt: { type: Date, default: Date.now, expires: '24h' } // Expire after 24 hours
});

const Idempotency = mongoose.model('Idempotency', idempotencySchema);

const idempotencyMiddleware = async (req, res, next) => {
    const key = req.headers['idempotency-key'];

    if (!key) return next();

    try {
        const existing = await Idempotency.findOne({ key });

        if (existing) {
            return res.status(existing.status).json(existing.response);
        }

        // Intercept res.json to save the response
        const originalJson = res.json;
        res.json = function (data) {
            Idempotency.create({
                key,
                response: data,
                status: res.statusCode
            }).catch(err => console.error('Failed to save idempotency key:', err.message));

            return originalJson.call(this, data);
        };

        next();
    } catch (err) {
        next(err);
    }
};

module.exports = idempotencyMiddleware;
