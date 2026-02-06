# AI Prompt Documentation: Wallet Transaction Platform

This document outlines the AI-assisted development workflow, prompt engineering strategies, and human-in-the-loop refinements used to build the Wallet Transaction Platform.

---

## 1. Introduction
This project was developed using advanced AI assistance to accelerate the system design and implementation phases. The development process involved a structured "Prompt-Refine-Validate" cycle. AI was leveraged for scaffolding the architecture and generating core business logic, while manual engineering was applied to ensure production-grade reliability, environmental compatibility, and alignment with financial auditing standards.

## 2. Primary Development Prompt
The following prompt was used to initialize the core system architecture and define the functional scope:

> **Prompt:** "Act as a Senior Backend Architect. Design and implement a production-ready Wallet Transaction Platform using Node.js, Express, and MongoDB (Mongoose). The system must support:
> 1. **Wallet Management**: One wallet per client with balance constraints (never below zero).
> 2. **Admin APIs**: Secure endpoints to credit and debit wallets.
> 3. **Order Lifecycle**: Atomic order creation where wallet deduction and order record insertion happen together.
> 4. **Ledger System**: A persistent transaction log recording type (credit/debit/order), amount, and balance_after for every wallet change.
> 5. **External Integration**: Call a fulfillment API after order creation and store the fulfillment ID.
> 6. **Architecture**: Implement a clean, layered structure (Controllers, Services, Models, Routes, Middleware)."

## 3. Enhancement Prompts
To address complex edge cases and production requirements, iterative enhancement prompts were used:

### Concurrency & Atomicity
> **Prompt:** "Modify the service layer to handle high concurrency. Implement MongoDB Transactions to ensure that wallet deductions and order creations are atomic. Include a safety check to detect if the MongoDB environment supports sessions (Replica Set vs. Standalone) and provide a graceful fallback."

### Idempotency
> **Prompt:** "Implement a custom middleware to handle idempotency. The system should accept an `idempotency-key` in the headers to prevent duplicate order processing if a client retries the same request due to network instability."

### Compensation Logic (Saga Pattern)
> **Prompt:** "Since fulfillment happens after the database transaction is committed, implement compensation logic. If the fulfillment API call fails, the system must automatically trigger a refund service to credit the wallet back and mark the order as failed."

### Ledger Audit Design
> **Prompt:** "Ensure the `Transaction` model acts as a source of truth. Every wallet update must be accompanied by a ledger entry that captures the `balance_after`. This should be enforced at the service level."

## 4. Testing Prompts
The following prompts guided the creation of verification and diagnostic tools:

### Automated Verification
> **Prompt:** "Generate a comprehensive JavaScript test script using Axios to verify the entire API flow: Admin Credit -> Balance Check -> Atomic Order Placement -> Idempotency Check -> Concurrent Request stress test."

### API Documentation (Postman)
> **Prompt:** "Analyze the implemented routes and controllers to generate a JSON structure compatible with Postman Collection v2.1, including pre-configured headers for `client-id` and example request bodies."

## 5. Engineering Customization
While AI generated the initial logic, critical engineering refinements were performed manually:
*   **Topology Awareness**: Refined the database connection logic to automatically detect "Single" vs. "ReplicaSet" topologies, ensuring the code works on both local developer machines and production clusters.
*   **Error Layering**: Custom global error-handling middleware was added to prevent internal stack traces from leaking to the client.
*   **Validation**: Implemented strict Zod schemas for every endpoint to ensure data type safety before reaching the service layer.

## 6. Ethical Disclosure
AI tools were used responsibly to accelerate boilerplate generation and architectural drafting. All system design decisions, financial logic validations, and security configurations were reviewed and verified to meet industry standards for financial software. The final implementation represents a collaborative effort between AI assistance and human technical oversight.
