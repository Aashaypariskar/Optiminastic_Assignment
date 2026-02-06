const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const CLIENT_ID = 'test_client_123';

async function runTests() {
    console.log('--- Starting Verification ---');

    try {
        // 1. Credit wallet
        console.log('1. Crediting wallet...');
        const creditRes = await axios.post(`${BASE_URL}/admin/wallet/credit`, {
            client_id: CLIENT_ID,
            amount: 1000
        });
        console.log('Credit Success:', creditRes.data);

        // 2. Check balance
        console.log('2. Checking balance...');
        const balanceRes = await axios.get(`${BASE_URL}/wallet/balance`, {
            headers: { 'client-id': CLIENT_ID }
        });
        console.log('Balance:', balanceRes.data);

        // 3. Concurrent Order Placement
        console.log('3. Placing concurrent orders (simulating race conditions)...');
        const orderPromises = [
            axios.post(`${BASE_URL}/orders`, { amount: 400 }, { headers: { 'client-id': CLIENT_ID } }),
            axios.post(`${BASE_URL}/orders`, { amount: 300 }, { headers: { 'client-id': CLIENT_ID } }),
            axios.post(`${BASE_URL}/orders`, { amount: 400 }, { headers: { 'client-id': CLIENT_ID } }), // This should fail or total should be correct
        ];

        const results = await Promise.allSettled(orderPromises);
        results.forEach((res, i) => {
            if (res.status === 'fulfilled') {
                console.log(`Order ${i + 1} Success:`, res.value.status);
            } else {
                console.log(`Order ${i + 1} Failed:`, res.reason.response?.data || res.reason.message);
            }
        });

        // 4. Final balance check
        const finalBalance = await axios.get(`${BASE_URL}/wallet/balance`, {
            headers: { 'client-id': CLIENT_ID }
        });
        console.log('Final Balance:', finalBalance.data);

    } catch (error) {
        console.error('Verification failed:', error.response?.data || error.message);
    }
}

// Note: Ensure the server is running before executing this script
runTests();
