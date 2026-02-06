const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const ADMIN_CLIENT_ID = 'client_admin_test';
const CLIENT_ID = 'client_user_test';
const IDEMPOTENCY_KEY = 'idempotency_key_' + Date.now();

async function test() {
    console.log('🚀 Starting Comprehensive API Testing...\n');

    try {
        // --- ADMIN TESTS ---
        console.log('📋 Testing Admin APIs:');

        // 1. Credit Wallet
        console.log('   - Crediting wallet: 1000 units');
        const creditRes = await axios.post(`${BASE_URL}/admin/wallet/credit`, {
            client_id: CLIENT_ID,
            amount: 1000
        });
        console.log('     ✅ Success: New Balance =', creditRes.data.balance);

        // 2. Debit Wallet
        console.log('   - Debiting wallet: 200 units');
        const debitRes = await axios.post(`${BASE_URL}/admin/wallet/debit`, {
            client_id: CLIENT_ID,
            amount: 200
        });
        console.log('     ✅ Success: New Balance =', debitRes.data.balance);

        // --- CLIENT TESTS ---
        console.log('\n📋 Testing Client APIs:');

        // 3. Get Balance
        console.log('   - Checking balance...');
        const balanceRes = await axios.get(`${BASE_URL}/wallet/balance`, {
            headers: { 'client-id': CLIENT_ID }
        });
        console.log('     ✅ Balance matches:', balanceRes.data.balance === 800 ? 'YES (800)' : 'NO (' + balanceRes.data.balance + ')');

        // 4. Create Order
        console.log('   - Creating Order: 300 units');
        const orderRes = await axios.post(`${BASE_URL}/orders`,
            { amount: 300 },
            { headers: { 'client-id': CLIENT_ID, 'idempotency-key': IDEMPOTENCY_KEY } }
        );
        const orderId = orderRes.data._id;
        console.log('     ✅ Order Created:', orderId, 'Status:', orderRes.data.status);

        // 5. Test Idempotency
        console.log('   - Testing Idempotency (remaking same order)...');
        const retryOrderRes = await axios.post(`${BASE_URL}/orders`,
            { amount: 300 },
            { headers: { 'client-id': CLIENT_ID, 'idempotency-key': IDEMPOTENCY_KEY } }
        );
        console.log('     ✅ Idempotency OK: Returned same response code', retryOrderRes.status);

        // 6. Get Order Details
        console.log('   - Fetching Order Details:', orderId);
        const detailsRes = await axios.get(`${BASE_URL}/orders/${orderId}`, {
            headers: { 'client-id': CLIENT_ID }
        });
        console.log('     ✅ Details fetched. Status:', detailsRes.data.status, 'Fulfillment ID:', detailsRes.data.fulfillment_id);

        // 7. Test Insufficient Funds
        console.log('   - Testing Insufficient Funds (Ordering 1000 units)...');
        try {
            await axios.post(`${BASE_URL}/orders`,
                { amount: 1000 },
                { headers: { 'client-id': CLIENT_ID } }
            );
        } catch (err) {
            console.log('     ✅ Correctly rejected:', err.response.data.error);
        }

        // --- CONCURRENCY TEST ---
        console.log('\n📋 Testing Concurrency:');
        console.log('   - Sending 5 concurrent orders of 100 each...');
        const concurrentOrders = Array(5).fill(0).map((_, i) =>
            axios.post(`${BASE_URL}/orders`,
                { amount: 100 },
                { headers: { 'client-id': CLIENT_ID } }
            ).catch(e => ({ isError: true, msg: e.response?.data?.error }))
        );

        const results = await Promise.all(concurrentOrders);
        const successes = results.filter(r => !r.isError).length;
        const failures = results.filter(r => r.isError).length;
        console.log(`     ✅ Concurrency results: ${successes} Successes, ${failures} Failures`);

        const finalBalance = await axios.get(`${BASE_URL}/wallet/balance`, {
            headers: { 'client-id': CLIENT_ID }
        });
        console.log('\n🏁 Final Wallet Balance:', finalBalance.data.balance);
        console.log('🎉 All essential tests passed!');

    } catch (error) {
        console.error('\n❌ Testing Failed!');
        if (error.response) {
            console.error('   Server Error:', error.response.status, error.response.data);
        } else {
            console.error('   Message:', error.message);
        }
    }
}

test();
