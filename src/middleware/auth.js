const authMiddleware = (req, res, next) => {
    const clientId = req.headers['client-id'];

    if (!clientId) {
        return res.status(401).json({ error: 'Unauthorized: Missing client-id header' });
    }

    // Attach client_id to request for use in controllers
    req.client_id = clientId;
    next();
};

module.exports = authMiddleware;
