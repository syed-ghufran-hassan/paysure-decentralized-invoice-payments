# PaySure — Decentralized Invoice Payments

**A blockchain-powered invoice creation and payment settlement application built on QDay Aevum Testnet.**

PaySure is a decentralized invoice payment application that combines Solidity smart contracts with a React frontend to provide blockchain-based invoice management and payment settlement.

The application connects businesses and customers through smart contracts, allowing invoice records and payment settlement activity to be recorded and retrieved from an EVM-compatible blockchain.

The frontend uses MetaMask and ethers.js to interact with deployed contracts, retrieve blockchain events, display invoice information, and provide transaction links to the QDay block explorer.

---

# 1. Project Information

| Property | Details |
|---|---|
| Project | PaySure |
| Description | Decentralized Invoice Payments |
| Blockchain | QDay Aevum Testnet |
| Chain ID | 44005 |
| Chain ID (Hex) | `0xABE5` |
| Smart Contract Language | Solidity |
| Smart Contract Framework | Foundry |
| Frontend Framework | React |
| Frontend Language | TypeScript |
| Build Tool | Vite |
| Blockchain Library | ethers.js v6 |
| Wallet | MetaMask |
| Payment Token | tUSD8 |
| Token Decimals | 6 |
| Frontend Hosting | GitHub Pages |
| CI/CD | GitHub Actions |

## Live Application

**Frontend:**

https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/

**GitHub Repository:**

https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments

**QDay Testnet Explorer:**

https://explorer-test.qday.info/

---

# 2. Project Objectives

The main objectives of PaySure are:

1. Provide an on-chain invoice management system.
2. Allow users to interact with invoice records through a wallet.
3. Record invoice creation through smart contract events.
4. Support payment settlement using an ERC-20-compatible payment token.
5. Retrieve invoice and payment information directly from the blockchain.
6. Provide transaction transparency through block explorer links.
7. Deliver an accessible React-based frontend.
8. Automate frontend deployment using GitHub Actions and GitHub Pages.

---

# 3. Technology Stack

## 3.1 Smart Contract Development

| Technology | Purpose |
|---|---|
| Solidity | Smart contract implementation |
| Foundry | Contract compilation, testing, and deployment |
| Forge | Build and test execution |
| Cast | Blockchain interaction and contract inspection |
| Anvil | Local EVM development and testing |
| OpenZeppelin | Reusable Solidity standards and components, where used |

## 3.2 Frontend Development

| Technology | Purpose |
|---|---|
| React 19 | Frontend application |
| TypeScript | Type-safe application development |
| Vite | Development server and production build |
| ethers.js v6 | Smart contract and blockchain interaction |
| React Router | Frontend routing |
| Lucide React | Interface icons |
| CSS | Application styling |

## 3.3 Infrastructure

| Technology | Purpose |
|---|---|
| QDay Aevum Testnet | Smart contract execution |
| MetaMask | Wallet connectivity and transaction signing |
| GitHub | Source code repository |
| GitHub Actions | Automated build and deployment |
| GitHub Pages | Public frontend hosting |

---

# 4. QDay Aevum Testnet Configuration

The application is configured to interact with QDay Aevum Testnet.

| Parameter | Configuration |
|---|---|
| Network Name | QDay Aevum Testnet |
| Chain ID | 44005 |
| Hex Chain ID | `0xABE5` |
| RPC Endpoint | `https://rpc-test.qday.info` |
| Block Explorer | `https://explorer-test.qday.info` |
| Native Currency | QOR |
| Payment Token | tUSD8 |
| Payment Token Decimals | 6 |

The frontend uses the QDay RPC endpoint through an ethers.js `JsonRpcProvider`.

MetaMask is used for wallet connectivity and transaction signing.

---

# 5. Deployed Smart Contracts

The following smart contracts have been deployed to QDay Aevum Testnet.

| Contract | Address |
|---|---|
| PayeeRegistry | `0x65Ef84efde5132148E218929952B9c061A80A88C` |
| InvoiceRegistry | `0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621` |
| PaymentSettlement | `0xE78A3D21f3c4D1357d7b40689866dBe92D434560` |
| Payment Token (tUSD8) | `0x456569838f1d43009A91ebA4263147Afd7233483` |

These are testnet addresses, not mainnet deployments.

## Contract Deployment Block

The deployment records identified the following deployment block for InvoiceRegistry and PaymentSettlement:

```text
Block (Decimal): 4560781
Block (Hex):     0x45978d
```

The deployment block is used as the starting point for frontend historical event retrieval.

---

# 6. Smart Contract Integration

The frontend interacts with the deployed contracts through ethers.js.

## 6.1 InvoiceRegistry

Contract:

```text
0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621
```

The frontend uses the following invoice event signature:

```solidity
event InvoiceCreated(
    uint256 indexed invoiceId,
    bytes32 indexed businessId,
    address indexed payee,
    uint256 amount,
    uint64 dueAt,
    bytes32 memoHash
);
```

The frontend also reads individual invoice records using:

```solidity
function getInvoice(uint256 invoiceId)
    view
    returns (
        tuple(
            uint256 id,
            bytes32 businessId,
            address payee,
            uint256 amount,
            uint64 dueAt,
            bytes32 memoHash,
            uint64 createdAt,
            uint8 status,
            address payer,
            uint64 paidAt
        )
    );
```

The returned information is used to populate the invoice listing interface.

## 6.2 PaymentSettlement

Contract:

```text
0xE78A3D21f3c4D1357d7b40689866dBe92D434560
```

The frontend listens for:

```solidity
event PaymentSettled(
    uint256 indexed invoiceId,
    address indexed payer,
    address indexed payee,
    address token,
    uint256 amount
);
```

Payment information is retrieved from blockchain event logs.

The frontend displays the invoice ID, payer, payee, token, amount, transaction hash, and block number.

## 6.3 Payment Token

Token address:

```text
0x456569838f1d43009A91ebA4263147Afd7233483
```

Token symbol:

```text
tUSD8
```

Decimals:

```text
6
```

The frontend uses ethers.js formatting utilities to convert token amounts into human-readable values.

Example:

```tsx
formatUnits(
  invoice.amount,
  QDAY_TESTNET.paymentToken.decimals
)
```

---

# 7. Frontend Architecture

The frontend is located in:

```text
frontend/
```

Important files include:

```text
frontend/
├── public/
├── src/
│   ├── contracts/
│   │   └── addresses.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

The root project also contains the Solidity contracts, deployment scripts, tests, Foundry configuration, and GitHub Actions workflow.

The exact contract source filenames and additional frontend components should be confirmed against the repository.

## 7.1 Contract Address Configuration

The frontend centralizes its network and contract configuration in:

```text
frontend/src/contracts/addresses.ts
```

The configuration contains:

- QDay network information.
- Chain ID.
- RPC endpoint.
- Explorer URL.
- PayeeRegistry address.
- InvoiceRegistry address.
- PaymentSettlement address.
- Payment token address.
- Payment token decimals.

This allows the frontend to use a consistent contract configuration.

## 7.2 Wallet Integration

MetaMask is used to connect the frontend to the user's wallet.

Implemented wallet functionality includes:

- Requesting wallet access.
- Reading connected accounts.
- Displaying the wallet address.
- Detecting account changes.
- Detecting chain changes.
- Updating wallet information.
- Refreshing wallet balances.
- Displaying connection and error messages.

The frontend uses the browser's `window.ethereum` provider for wallet interactions.

## 7.3 Invoice Listing

The All Invoices page retrieves invoice records from the QDay blockchain.

Displayed information includes:

| Field | Description |
|---|---|
| Invoice | Invoice identifier |
| Payee | Payee wallet address |
| Amount | Invoice amount in tUSD8 |
| Due Date | Invoice due date |
| Status | Invoice status |
| Transaction | Link to the transaction in the QDay explorer |

The page also provides a refresh function and displays the last successful update time.

## 7.4 Payment Listing

The Payments page is designed to display payment settlement events.

Information includes:

- Invoice ID.
- Payer address.
- Payee address.
- Payment token.
- Payment amount.
- Transaction hash.
- Block number.

## 7.5 Activity History

The Activity page combines invoice creation and payment settlement events.

The intended activity records include:

- Invoice creation.
- Payment settlement.
- Transaction references.
- Block timestamps.
- Amount information.

## 7.6 Dashboard

The dashboard provides the main application navigation and wallet-related information.

The frontend contains sections for:

- Dashboard.
- Invoices.
- Payments.
- Activity.

---

# 8. Blockchain Event Retrieval

One of the important implementation challenges was retrieving historical events from QDay Aevum Testnet.

The frontend uses ethers.js:

```tsx
const provider = new JsonRpcProvider(
  QDAY_TESTNET.rpcUrl
);
```

It then creates contract instances:

```tsx
const invoiceContract = new Contract(
  QDAY_TESTNET.contracts.invoiceRegistry,
  INVOICE_ABI,
  provider
);

const settlementContract = new Contract(
  QDAY_TESTNET.contracts.paymentSettlement,
  SETTLEMENT_ABI,
  provider
);
```

The frontend retrieves the latest block:

```tsx
const latestBlock = await provider.getBlockNumber();
```

It queries events using:

```tsx
contract.queryFilter(
  filter,
  startBlock,
  endBlock
);
```

## 8.1 Deployment-Block Optimization

The first implementation started scanning from block zero.

This caused unnecessary historical RPC requests.

The deployment block was identified as:

```text
4560781
```

The starting block was changed to:

```tsx
let startBlock = 4560781;
```

## 8.2 RPC Block-Range Limitation

QDay RPC returned:

```text
Error: server returned an error response:
error code -32000:
block range too large, max range: 1000
```

The frontend was updated to use:

```tsx
let chunkSize = 1000;
```

The event retrieval function also retains adaptive chunk reduction if an RPC request fails.

This allows the frontend to retrieve events in smaller batches.

## 8.3 Event Retrieval

Invoice and payment events are retrieved concurrently:

```tsx
const [invoiceLogs, paymentLogs] = await Promise.all([
  readEvents(invoiceContract, "InvoiceCreated"),
  readEvents(settlementContract, "PaymentSettled"),
]);
```

Invoice state is then read using `getInvoice()`.

The frontend formats token amounts and builds invoice and payment records.

---

# 9. Verified On-Chain Invoice

The frontend successfully retrieved and displayed an invoice from QDay Aevum Testnet.

| Field | Retrieved Value |
|---|---|
| Invoice ID | `1` |
| Payee | `0x4699...dc1a` |
| Amount | `125.0 tUSD8` |
| Due Date | No due date |
| Status | Pending |
| Transaction Hash | `0x6034076faa1d578e4ce1d865e7546be93947247db6ba428a81dea98b96a98d96` |

The invoice was displayed in the All Invoices page.

The interface also displayed:

```text
Last updated: 9:08:31 AM
```

This confirms that the frontend successfully:

1. Connected to the QDay RPC.
2. Retrieved the InvoiceCreated event.
3. Read invoice state through `getInvoice(1)`.
4. Formatted the invoice amount.
5. Rendered the invoice in the React interface.
6. Displayed a transaction explorer link.

---

# 10. Installation and Local Development

## Prerequisites

- Git.
- Node.js 22.
- npm.
- MetaMask.
- Foundry for smart contract development.

## Clone the Repository

```bash
git clone https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments.git

cd paysure-decentralized-invoice-payments
```

## Install Frontend Dependencies

```bash
cd frontend

npm install
```

## Start the Frontend

```bash
npm run dev
```

Vite normally starts the local application at:

```text
http://localhost:5173/
```

## Build the Frontend

```bash
npm run build
```

The production output is generated in:

```text
frontend/dist/
```

## Preview the Production Build

```bash
npm run preview
```

---

# 11. Smart Contract Development Commands

The project uses Foundry.

## Compile Contracts

```bash
forge build
```

## Run Tests

```bash
forge test
```

For verbose test output:

```bash
forge test -vv
```

For detailed traces:

```bash
forge test -vvvv
```

## Inspect Contract Bytecode

```bash
cast code \
  0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621 \
  --rpc-url https://rpc-test.qday.info
```

## Check the Current Block

```bash
cast block-number \
  --rpc-url https://rpc-test.qday.info
```

## Query Contract State

```bash
cast call \
  0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621 \
  "getInvoice(uint256)" 1 \
  --rpc-url https://rpc-test.qday.info
```

## Query Historical Logs

```bash
cast logs \
  --rpc-url https://rpc-test.qday.info \
  --address 0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621 \
  --from-block 4560781 \
  --to-block 4561780
```

QDay RPC supports a maximum range of 1,000 blocks per log query.

---

# 12. GitHub Pages Deployment

The frontend is hosted through GitHub Pages.

Repository:

https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments

Published frontend:

https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/

## 12.1 Vite Configuration

File:

```text
frontend/vite.config.ts
```

Configuration:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/paysure-decentralized-invoice-payments/',
})
```

The fixed base path is required because this is a GitHub Pages project site.

No environment variables are used for the Vite base configuration.

## 12.2 GitHub Actions Workflow

File:

```text
.github/workflows/deploy.yml
```

The workflow:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Configures GitHub Pages.
4. Installs dependencies.
5. Builds the frontend.
6. Uploads the `frontend/dist` directory.
7. Deploys the artifact to GitHub Pages.

## 12.3 Deployment Workflow

The workflow uses:

- `actions/checkout@v4`
- `actions/setup-node@v4`
- `actions/configure-pages@v5`
- `actions/upload-pages-artifact@v3`
- `actions/deploy-pages@v4`

The workflow is triggered by pushes to `main` and manual dispatch.

## 12.4 Automatic Deployment

To publish future frontend changes:

```bash
git add .

git commit -m "Update PaySure frontend"

git push origin main
```

GitHub Actions automatically builds and deploys the updated frontend.

---

# 13. Security Considerations

- Never commit private keys or wallet seed phrases.
- Never expose deployment credentials in frontend source code.
- Use MetaMask for wallet transaction signing.
- Treat contract addresses and public RPC endpoints as public information.
- Validate transaction parameters in smart contracts.
- Review authorization and access-control mechanisms.
- Test token approval and payment settlement behavior.
- Perform a security audit before any production deployment.

The current application is deployed on a testnet and is not a production financial service.

---

# 14. Current Project Status

| Component | Status |
|---|---|
| Solidity contracts | Deployed to QDay testnet |
| Foundry deployment | Completed |
| QDay network configuration | Completed |
| Contract address configuration | Completed |
| React frontend | Implemented |
| MetaMask connectivity | Implemented |
| Wallet account detection | Implemented |
| Invoice event retrieval | Verified |
| Invoice state retrieval | Verified |
| Invoice listing page | Verified |
| Payment event retrieval code | Implemented |
| Payments page | Implemented; further verification needed |
| Activity page | Implemented; further verification needed |
| GitHub Actions | Successful |
| GitHub Pages | Successfully deployed |
| Live frontend | Available |

---

# 15. Future Development

Potential future improvements include:

- Complete end-to-end invoice creation and payment testing.
- Verify the payment settlement event against actual transactions.
- Improve payment history retrieval.
- Verify invoice status transitions.
- Add invoice search and filtering.
- Add pagination for historical records.
- Optimize block timestamp retrieval.
- Improve error handling and transaction notifications.
- Expand Foundry unit and integration tests.
- Add invariant and fuzz testing.
- Perform a comprehensive smart contract security review.
- Prepare a production deployment after testnet validation.

---

# License

Specify the project's selected open-source license here.

---

**PaySure — Decentralized Invoice Payments**

Built with Solidity, Foundry, React, TypeScript, ethers.js, and QDay Aevum Testnet.
