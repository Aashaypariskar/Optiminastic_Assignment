# Wallet Transaction Platform

A production-ready Node.js backend for managing client wallets, orders, and fulfillment.

## 🚀 Local Setup Instructions

### 1. Prerequisites
- **Node.js** (v16+)
- **MongoDB** (Standalone or Replica Set)
- **Git** (optional)

### 2. Installation
Clone the repository (or extract the files) and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory (one has already been created for you). 
If it doesn't exist, copy from `.env.example`:
```bash
cp .env.example .env
```
Ensure your `MONGODB_URI` points to your local MongoDB instance:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/wallet_platform
FULFILLMENT_API_URL=https://jsonplaceholder.typicode.com/posts
NODE_ENV=development
```

### 4. Running the Server
Start the server in development mode (with hot-reload):
```bash
npm run dev
```
The server will be running at `http://localhost:3000`.

---

## 🧪 Testing and Verification

### Automated Verification
I have included a script to test all core flows (Credit, Debit, Orders, Concurrency, and Idempotency).
With the server running, open a new terminal and run:
```bash
node final_test.js
```

### Manual Testing (Postman)
Import the provided Postman collection to test individual endpoints:
`Wallet_Transaction_Platform.postman_collection.json`

---

## 🛠 Project Structure
- `src/models`: Mongoose schemas for Wallet, Transaction, and Order.
- `src/services`: Business logic (Wallet updates, Order lifecycle, Fulfillment).
- `src/controllers`: Request handling and response formatting.
- `src/middleware`: Auth, validation, idempotency, and error handling.

## 💡 Important Notes on Transactions
- The system is designed to use **MongoDB Transactions** for atomicity.
- **Standalone MongoDB**: If your local MongoDB is not a Replica Set, the system will automatically detect this and bypass transactions while maintaining consistency through service-tier logic.
- **Idempotency**: Use the `idempotency-key` header to prevent duplicate order processing.
