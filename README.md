# PaySure – Decentralized Invoice Payment & Settlement

**Invoice. Pay. Verify.**

PaySure is a blockchain-powered invoice payment and settlement platform designed to make business payments more transparent, verifiable, and efficient.

The platform enables merchants to register their businesses, create on-chain invoices, and receive ERC-20 stablecoin payments directly from customers through smart contracts.

By leveraging blockchain technology, PaySure provides transparent payment records, verifiable invoice statuses, and atomic payment settlement without requiring a centralized payment processor to maintain the payment ledger.

## Problem Statement

Traditional invoice payment systems often rely on centralized intermediaries and fragmented payment records.

Merchants and customers may encounter:

- Delayed payment confirmation.
- Limited transparency into payment status.
- Difficulty independently verifying completed transactions.
- Dependence on centralized payment infrastructure.
- Inefficient reconciliation between invoices and payments.

PaySure addresses these challenges by bringing invoice creation, payment processing, and settlement verification on-chain.

## Solution

PaySure introduces a smart-contract-based payment infrastructure where:

1. Merchants register their business identifiers and receiving wallets.
2. Registered merchants create invoices with fixed payment amounts.
3. Customers approve the required ERC-20 token allowance.
4. Customers pay invoices directly through the settlement contract.
5. The invoice status is updated atomically with the token transfer.
6. Anyone can independently verify the resulting invoice status and payment record.

## Core Features

### 1. Merchant Registration

Merchants register a business identifier and associate it with a receiving wallet.

The registry stores:

- Business identifier.
- Merchant wallet address.
- Display name hash.
- Registration status.

Merchants can update their receiving wallet.

### 2. On-Chain Invoice Creation

Only the wallet currently registered for a business can create invoices.

Each invoice contains:

- Unique invoice ID.
- Business identifier.
- Payee wallet.
- Payment amount.
- Due timestamp.
- Memo hash.
- Creation timestamp.
- Payment status.
- Payer address.
- Payment timestamp.

### 3. Stablecoin Payments

Customers pay invoices using an ERC-20 payment token.

The payment process requires the customer to approve the settlement contract before executing the payment.

### 4. Atomic Settlement

PaySure updates invoice status and transfers tokens within the same transaction.

If the token transfer fails, the entire transaction reverts, including the invoice status update.

This prevents an invoice from being marked as paid without a successful token transfer.

### 5. Payment Verification

Invoice information can be independently retrieved from the InvoiceRegistry.

Payment records include the payer address, payment timestamp, invoice amount, and payee address.

## Smart Contract Architecture

The system consists of four primary contracts.

| Contract | Responsibility |
|---|---|
| PayeeRegistry | Merchant registration and receiving wallet management |
| InvoiceRegistry | Invoice creation, storage, and payment status management |
| PaymentSettlement | Payment validation and ERC-20 settlement |
| MockTUSD8 | Six-decimal ERC-20 token for development and testing |

## QDay Testnet Deployment

PaySure's core smart contracts have been successfully deployed to **QDay Testnet**.

### Deployed Contract Addresses

| Contract | Address | Deployment Status |
|---|---|---|
| PayeeRegistry | `0x65Ef84efde5132148E218929952B9c061A80A88C` | ✅ Deployed |
| InvoiceRegistry | `0x2D9cfc8265867Ce4edCa8a7FdAF6a271e4D5b621` | ✅ Deployed |
| PaymentSettlement | `0xE78A3D21f3c4D1357d7b40689866dBe92D434560` | ✅ Deployed |

### Contract Responsibilities

- **PayeeRegistry:** Registers merchants and manages their payment-receiving wallet addresses.
- **InvoiceRegistry:** Creates invoices, stores invoice details, and tracks payment status.
- **PaymentSettlement:** Processes invoice payments through ERC-20 token transfers and updates invoice payment status.

### Project Development Status

| Component | Status |
|---|---|
| Core Solidity smart contracts | ✅ Completed |
| Local Anvil deployment | ✅ Completed |
| Local invoice payment flow | ✅ Tested successfully |
| QDay Testnet deployment | ✅ Completed |
| Frontend development | 🚧 In progress |
| Frontend integration with QDay Testnet | 🚧 In progress |
| Complete testnet end-to-end verification | ⏳ Pending |

**Note:** The addresses listed above belong to the QDay Testnet deployment. Local Anvil deployment addresses are separate and should only be used for local development and testing.

### Contract Interaction Flow

Merchant:

1. Calls `registerPayee()` on PayeeRegistry.
2. Calls `createInvoice()` on InvoiceRegistry.

Customer:

1. Calls `approve()` on the ERC-20 token.
2. Calls `payInvoice()` on PaymentSettlement.

Settlement:

1. Retrieves the invoice.
2. Validates that it is pending.
3. Prevents the payee from paying their own invoice.
4. Calls `markPaid()` on InvoiceRegistry.
5. Transfers the payment token to the merchant.
6. Emits the PaymentSettled event.

## Technology Stack

### Smart Contracts

- Solidity ^0.8.26
- Foundry
- OpenZeppelin Contracts
- ERC-20

### Blockchain

- Anvil local development network
- QDay network integration (planned/under development)

### Frontend

- React
- TypeScript
- Vite
- ethers.js
- MetaMask

## Repository Structure

```text
paysure-decentralized-invoice-payments/
│
├── src/
│   ├── interfaces/
│   │   ├── IPayeeRegistry.sol
│   │   └── IInvoiceRegistry.sol
│   │
│   ├── PayeeRegistry.sol
│   ├── InvoiceRegistry.sol
│   ├── PaymentSettlement.sol
│   └── MockTUSD8.sol
│
├── script/
│   └── Deploy.s.sol
│
├── test/
│   └── ...
│
├── frontend/
│   └── ...
│
├── broadcast/
│
├── foundry.toml
├── README.md
└── .gitignore
```

## Local Development Setup

### Prerequisites

- Node.js and npm
- Foundry
- MetaMask
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/paysure-decentralized-invoice-payments.git

cd paysure-decentralized-invoice-payments
```

### 2. Install Solidity dependencies

```bash
forge install
```

### 3. Compile contracts

```bash
forge build
```

### 4. Run tests

```bash
forge test -vvv
```

### 5. Start Anvil

Open a separate terminal:

```bash
anvil
```

### 6. Deploy contracts

```bash
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --broadcast
```

The deployment script should configure the settlement contract after deployment.

### 7. Configure MetaMask

Add a custom network:

| Setting | Value |
|---|---|
| Network Name | Anvil Local |
| RPC URL | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Currency Symbol | ETH |

Import an Anvil development account into MetaMask for local testing.

**Security note:** Never use Anvil development private keys on public networks.

## Payment Token

PaySure currently uses MockTUSD8 for local development.

The token uses six decimal places.

For example:

```text
1 tUSD8  = 1000000 units
125 tUSD8 = 125000000 units
```

MockTUSD8 is a development token and does not represent real-world stablecoin value.

## Security Considerations

PaySure incorporates several security mechanisms:

- OpenZeppelin SafeERC20 for token transfers.
- ReentrancyGuard for payment execution.
- Restricted invoice payment status updates.
- Merchant authorization for invoice creation.
- One-time settlement contract configuration.
- Zero-address and zero-amount validation.
- Atomic invoice updates and token transfers.

Additional testing should cover unauthorized access, insufficient balances, missing allowances, duplicate payments, and other adversarial scenarios.

## Current Development Status

| Component | Status |
|---|---|
| PayeeRegistry | Implemented |
| InvoiceRegistry | Implemented |
| PaymentSettlement | Implemented |
| MockTUSD8 | Implemented |
| Local contract deployment | Completed |
| Merchant registration | Verified |
| Invoice creation | Verified |
| ERC-20 approval | Verified |
| Invoice settlement | Verified |
| Merchant token receipt | Verified |
| React frontend | In development |
| MetaMask integration | Planned |
| QDay testnet deployment | In progress |

## Roadmap

- [x] Implement merchant registration.
- [x] Implement invoice creation.
- [x] Implement ERC-20 payment settlement.
- [x] Implement invoice status verification.
- [x] Complete local end-to-end payment verification.
- [ ] Build React merchant dashboard.
- [ ] Integrate MetaMask.
- [ ] Build customer invoice payment interface.
- [ ] Implement transaction history.
- [ ] Complete negative and security testing.
- [ ] Deploy and verify contracts on QDay testnet.

## Disclaimer

PaySure is an experimental blockchain payment application.

The current implementation uses a mock ERC-20 token for development and testing. It is not audited and should not be used to process real funds.

## License

MIT License.