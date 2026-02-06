const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

class FulfillmentService {
    constructor() {
        this.url = process.env.FULFILLMENT_API_URL || 'https://jsonplaceholder.typicode.com/posts';
    }

    /**
     * Call external fulfillment API with retry logic
     */
    async callFulfillment(client_id, order_id, retries = 3) {
        let lastError;

        for (let i = 0; i < retries; i++) {
            try {
                const response = await axios.post(this.url, {
                    userId: client_id,
                    title: order_id.toString()
                });

                return {
                    success: true,
                    fulfillment_id: response.data.id.toString()
                };
            } catch (error) {
                lastError = error;
                console.error(`Fulfillment API attempt ${i + 1} failed: ${error.message}`);
                // Exponential backoff or simple delay can be added here
                if (i < retries - 1) await new Promise(res => setTimeout(res, 1000));
            }
        }

        return {
            success: false,
            error: lastError.message
        };
    }
}

module.exports = new FulfillmentService();
