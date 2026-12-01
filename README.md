# PaySure — Decentralized Invoice Payments

PaySure is a decentralized invoice payment application built on the QDay Aevum Testnet. It enables businesses to create invoices and customers to settle payments using blockchain-based transactions.

The project combines Solidity smart contracts, Foundry, React, TypeScript, Vite, ethers.js, and MetaMask to provide an on-chain invoice payment experience.

## Live Application

**Frontend:**  
https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/

**GitHub Repository:**  
https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments

**Blockchain Explorer:**  
https://explorer-test.qday.info/

## Project Overview

PaySure aims to provide a transparent and verifiable invoice payment system.

Instead of relying entirely on centralized invoice records, PaySure records invoice creation and payment settlement transactions on the blockchain.

Users can connect their MetaMask wallets, interact with deployed smart contracts, and inspect transaction records through the QDay blockchain explorer.

## Technology Stack

### Smart Contracts
- Solidity
- Foundry
- Forge
- Cast
- EVM-compatible smart contracts

### Frontend
- React 19
- TypeScript
- Vite
- ethers.js v6
- React Router
- Lucide React
- CSS

### Blockchain and Wallet
- QDay Aevum Testnet
- MetaMask
- JSON-RPC
- ERC-20 payment token

### Deployment
- GitHub
- GitHub Actions
- GitHub Pages

## Network Configuration

| Configuration | Value |
|---|---|
| Network | QDay Aevum Testnet |
| Chain ID | 44005 |
| Chain ID (Hex) | 0xABE5 |
| RPC URL | https://rpc-test.qday.info |
| Explorer | https://explorer-test.qday.info |
| Payment Token | tUSD8 |
| Token Decimals | 6 |

## Deployed Smart Contracts

The following contracts have been deployed to QDay Aevum Testnet.

| Contract | Address |
|---|---|
| PayeeRegistry | `0x65Ef84efde5132148E218929952B9c061A80A88C` |
| InvoiceRegistry | `0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621` |
| PaymentSettlement | `0xE78A3D21f3c4D1357d7b40689866dBe92D434560` |
| Payment Token (tUSD8) | `0x456569838f1d43009A91ebA4263147Afd7233483` |

All addresses above refer to testnet deployments.

## Application Features

### 1. Wallet Connectivity
- Connect MetaMask.
- Detect the connected wallet account.
- Detect network changes.
- Switch wallet accounts.
- Read wallet balances.

### 2. Invoice Management
- Retrieve invoices recorded on the blockchain.
- Display invoice identifiers.
- Display payee addresses.
- Display invoice amounts.
- Display due dates.
- Display invoice statuses.
- Link invoice transactions to the QDay explorer.

### 3. Payment Settlement
- Interact with the deployed payment settlement contract.
- Use the configured ERC-20 payment token.
- Record successful payment settlement events.
- Retrieve payment information from blockchain events.

### 4. Blockchain Activity
- Retrieve invoice creation events.
- Retrieve payment settlement events.
- Display transaction hashes.
- Display block-related activity information.

### 5. Dashboard
- Display wallet-related information.
- Display token balances.
- Provide navigation between application sections.

## Frontend Architecture

The frontend is located in the `frontend/` directory.

```text
paysure-decentralized-invoice-payments/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── contracts/
│   │   │   └── addresses.ts
│   │   │
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── src/
│   └── Solidity smart contracts
│
├── script/
│   └── Deployment scripts
│
├── test/
│   └── Smart contract tests
│
├── foundry.toml
├── README.md
└── BUILD_LOG.md
```

*The exact Solidity directory and file names may vary depending on the current repository structure.*

## Installation and Local Development

### Prerequisites

- Node.js 22
- npm
- MetaMask
- Git
- Foundry (for smart contract development)

### Clone the Repository

```bash
git clone https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments.git

cd paysure-decentralized-invoice-payments
```

### Install Frontend Dependencies

```bash
cd frontend

npm install
```

### Start Development Server

```bash
npm run dev
```

The Vite development server will provide a local URL, usually:

```text
http://localhost:5173/
```

### Build for Production

```bash
npm run build
```

The production build is generated in:

```text
frontend/dist/
```

## Smart Contract Development

The smart contracts use Foundry.

Install dependencies:

```bash
forge install
```

Compile contracts:

```bash
forge build
```

Run tests:

```bash
forge test -vv
```

Inspect a deployed contract:

```bash
cast code CONTRACT_ADDRESS \
  --rpc-url https://rpc-test.qday.info
```

Read blockchain information:

```bash
cast block-number \
  --rpc-url https://rpc-test.qday.info
```

## GitHub Pages Deployment

The frontend is deployed using GitHub Actions.

Workflow location:

```text
.github/workflows/deploy.yml
```

The workflow performs the following operations:

1. Checks out the GitHub repository.
2. Configures Node.js.
3. Configures GitHub Pages.
4. Installs frontend dependencies.
5. Builds the React application.
6. Uploads the production build artifact.
7. Deploys the artifact to GitHub Pages.

### Deployment Trigger

The deployment workflow runs automatically when changes are pushed to the `main` branch.

It can also be triggered manually using `workflow_dispatch`.

### Vite Configuration

GitHub Pages requires the correct repository base path.

Current production configuration:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/paysure-decentralized-invoice-payments/',
})
```

### Deployment URL

https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/

## Verified On-Chain Invoice

The frontend successfully retrieved an invoice from the QDay blockchain.

| Field | Value |
|---|---|
| Invoice ID | 1 |
| Payee | `0x4699...dc1a` |
| Amount | 125.0 tUSD8 |
| Due Date | No due date |
| Status | Pending |
| Transaction Hash | `0x6034076faa1d578e4ce1d865e7546be93947247db6ba428a81dea98b96a98d96` |

This confirms that the frontend can retrieve invoice creation events and read invoice state from the deployed InvoiceRegistry contract.

## Blockchain Data Retrieval

The frontend uses ethers.js with a JSON-RPC provider to retrieve blockchain information.

The invoice and payment history is obtained through contract events.

The application starts scanning from the contract deployment block rather than block zero to avoid unnecessary historical requests.

The QDay RPC enforces a maximum log-query range of 1,000 blocks per request. Therefore, the frontend retrieves events in manageable batches.

## Security Considerations

- Never expose private keys or seed phrases in frontend code.
- Never commit `.env` files containing secrets.
- Wallet signing should be performed through MetaMask.
- Contract addresses and public RPC endpoints are not private credentials.
- The application currently operates on a testnet and should not be considered production-ready.
- Smart contracts should undergo appropriate security reviews before mainnet deployment.

## Current Project Status

| Component | Status |
|---|---|
| Solidity contracts | Deployed |
| QDay Aevum integration | Completed |
| Contract address configuration | Completed |
| React frontend | Implemented |
| MetaMask integration | Implemented |
| Invoice blockchain retrieval | Verified |
| Invoice listing interface | Verified |
| GitHub Actions workflow | Deployed successfully |
| GitHub Pages hosting | Live |
| Payment history | Implemented; further verification needed |
| Activity history | Implemented; further verification needed |
| Full end-to-end payment testing | Further verification needed |

## Future Improvements

- Complete end-to-end invoice payment testing.
- Verify payment history and activity history against on-chain transactions.
- Improve invoice filtering and searching.
- Add pagination for large invoice histories.
- Improve transaction status notifications.
- Add more comprehensive smart contract tests.
- Perform a smart contract security audit.
- Prepare for production deployment after testnet validation.

## License

Add the project's selected license here.

---

**PaySure — Decentralized Invoice Payments**  
Built with Solidity, Foundry, React, ethers.js, and QDay Aevum Testnet.
