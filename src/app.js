const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error-handler');

// Route imports
const adminRoutes = require('./routes/admin.routes');
const orderRoutes = require('./routes/order.routes');
const walletRoutes = require('./routes/wallet.routes');

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const idempotencyMiddleware = require('./middleware/idempotency');

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(idempotencyMiddleware);

// Routes
app.use('/admin', adminRoutes);
app.use('/orders', orderRoutes);
app.use('/wallet', walletRoutes);

// Health check
app.get('/health', (req, res) => res.status(200).send('OK'));

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

module.exports = app;
