const { z } = require('zod');

const creditDebitSchema = z.object({
    client_id: z.string().min(1, 'client_id is required'),
    amount: z.number().positive('amount must be positive')
});

const createOrderSchema = z.object({
    amount: z.number().positive('amount must be positive')
});

const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (err) {
        res.status(400).json({
            error: 'Validation Error',
            details: err.errors.map(e => ({ path: e.path, message: e.message }))
        });
    }
};

module.exports = {
    validate,
    creditDebitSchema,
    createOrderSchema
};
