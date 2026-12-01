# PaySure — Complete Development and Engineering Build Log

**Project:** PaySure — Decentralized Invoice Payments  
**Repository:** syed-ghufran-hassan/paysure-decentralized-invoice-payments  
**Development Environment:** Ubuntu Linux  
**Blockchain:** QDay Aevum Testnet  
**Chain ID:** 44005  
**Frontend:** React + TypeScript + Vite  
**Smart Contracts:** Solidity + Foundry  
**Hosting:** GitHub Pages  
**Automation:** GitHub Actions  
**Last Updated:** December 1, 2026

---

# Table of Contents

1. Project Initialization
2. Development Environment
3. Smart Contract Architecture
4. Foundry Development and Deployment
5. QDay Testnet Configuration
6. Deployment Address Verification
7. Payment Token Configuration
8. Frontend Initialization
9. React and TypeScript Implementation
10. MetaMask Integration
11. Wallet Account and Network Handling
12. Frontend Build Errors
13. React Rendering and HMR Issues
14. Invoice Data Retrieval
15. Historical Blockchain Scanning Problem
16. QDay RPC Block-Range Limitation
17. Event Retrieval Optimization
18. Invoice State and Data Formatting
19. Invoice Listing Interface
20. Payments and Activity Interfaces
21. GitHub Repository Preparation
22. Vite GitHub Pages Configuration
23. GitHub Actions Workflow
24. Initial GitHub Pages Deployment Failure
25. Deployment Configuration Correction
26. Successful GitHub Pages Deployment
27. Final Verified Application State
28. Issues and Resolutions Summary
29. Remaining Testing and Development
30. Final Project Milestone

---

# 1. Project Initialization

## Objective

Develop PaySure as a decentralized invoice payment application.

The application was designed around three main components:

1. Solidity smart contracts for on-chain invoice and payment operations.
2. A React frontend for user interaction.
3. QDay Aevum Testnet for blockchain execution and transaction records.

The objective was to connect the frontend directly to deployed smart contracts instead of relying on static or mocked invoice data.

## Initial Technology Selection

| Technology | Selected Tool |
|---|---|
| Smart Contract Language | Solidity |
| Smart Contract Framework | Foundry |
| Blockchain Network | QDay Aevum Testnet |
| Frontend Framework | React |
| Frontend Language | TypeScript |
| Build Tool | Vite |
| Blockchain Library | ethers.js v6 |
| Wallet | MetaMask |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions |

**Result:** Project architecture established.

---

# 2. Development Environment

Development was carried out on Ubuntu Linux.

Project working directory:

```bash
~/Downloads/mvp/paysure-qday
```

Frontend directory:

```bash
~/Downloads/mvp/paysure-qday/frontend
```

The frontend uses npm for dependency management.

The frontend package configuration includes:

```json
{
  "name": "frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "oxlint",
    "preview": "vite preview"
  }
}
```

## Installed Dependencies

### Production Dependencies

- `ethers`
- `lucide-react`
- `react`
- `react-dom`
- `react-router-dom`

### Development Dependencies

- `@types/node`
- `@types/react`
- `@types/react-dom`
- `@vitejs/plugin-react`
- `oxlint`
- `typescript`
- `vite`

The package configuration uses:

- React 19.
- TypeScript 7.
- Vite 8.
- ethers.js 6.

**Result:** Frontend development environment established.

---

# 3. Smart Contract Architecture

The deployed PaySure system contains the following main contracts.

| Contract | Responsibility |
|---|---|
| PayeeRegistry | Payee-related registry functionality |
| InvoiceRegistry | Invoice record management |
| PaymentSettlement | Payment settlement functionality |
| Payment Token | ERC-20-compatible payment asset |

The exact internal authorization rules, storage layout, validation conditions, and complete business logic should be documented against the Solidity source files rather than inferred from contract names.

## Main Smart Contract Addresses

| Contract | Address |
|---|---|
| PayeeRegistry | `0x65Ef84efde5132148E218929952B9c061A80A88C` |
| InvoiceRegistry | `0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621` |
| PaymentSettlement | `0xE78A3D21f3c4D1357d7b40689866dBe92D434560` |
| Payment Token | `0x456569838f1d43009A91ebA4263147Afd7233483` |

**Result:** Contract architecture and deployed addresses documented.

---

# 4. Foundry Development and Deployment

Foundry was used as the smart contract development and deployment framework.

The deployment process used Foundry scripts and broadcast records.

## Important Foundry Commands

Compile contracts:

```bash
forge build
```

Run contract tests:

```bash
forge test
```

Run verbose tests:

```bash
forge test -vv
```

Run tests with detailed traces:

```bash
forge test -vvvv
```

Inspect deployed contract bytecode:

```bash
cast code CONTRACT_ADDRESS \
  --rpc-url https://rpc-test.qday.info
```

Inspect the current block:

```bash
cast block-number \
  --rpc-url https://rpc-test.qday.info
```

## Deployment Records

Foundry deployment records were inspected using:

```bash
grep -R -n -E \
'"contractName"|"contractAddress"|"blockNumber"|"transactionHash"' \
broadcast/
```

Relevant deployment record:

```text
broadcast/Deploy.s.sol/44005/run-latest.json
```

The deployment records were used to identify the actual deployed contract addresses and deployment block.

**Result:** QDay testnet deployment records identified.

**Important:** Individual Foundry test results and complete deployment transaction hashes are not reproduced here because their full output has not been retained in the current development record.

---

# 5. QDay Aevum Testnet Configuration

The application was configured for QDay Aevum Testnet.

## Network Parameters

```text
Network:       QDay Aevum Testnet
Chain ID:      44005
Hex Chain ID:  0xABE5
RPC:           https://rpc-test.qday.info
Explorer:      https://explorer-test.qday.info
Native Token:  QOR
Payment Token: tUSD8
Decimals:      6
```

The frontend connects to QDay through:

```tsx
new JsonRpcProvider(QDAY_TESTNET.rpcUrl);
```

The MetaMask network configuration uses chain ID:

```text
0xABE5
```

**Result:** QDay network configuration implemented.

---

# 6. Deployment Address Verification

The following contract addresses were obtained from Foundry deployment records.

```text
PayeeRegistry:
0x65Ef84efde5132148E218929952B9c061A80A88C

InvoiceRegistry:
0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621

PaymentSettlement:
0xE78A3D21f3c4D1357d7b40689866dBe92D434560

Payment Token:
0x456569838f1d43009A91ebA4263147Afd7233483
```

The deployment records for InvoiceRegistry and PaymentSettlement identified the deployment block:

```text
4560781
```

Hexadecimal representation:

```text
0x45978d
```

This information later became important when optimizing frontend event retrieval.

**Result:** Contract deployment information established.

---

# 7. Payment Token Configuration

The frontend was configured to use the deployed tUSD8 token.

```text
Token Symbol: tUSD8
Token Decimals: 6
Token Address:
0x456569838f1d43009A91ebA4263147Afd7233483
```

The frontend uses ethers.js utilities to format raw token values.

Example:

```tsx
formatUnits(
  invoice.amount,
  QDAY_TESTNET.paymentToken.decimals
);
```

This prevents raw token units from being displayed as human-readable invoice amounts.

The token ABI includes:

```solidity
function balanceOf(address account)
    view
    returns (uint256);

function symbol()
    view
    returns (string);

function decimals()
    view
    returns (uint8);
```

**Result:** Token configuration and frontend formatting implemented.

---

# 8. Frontend Initialization

The React frontend was created in:

```text
frontend/
```

The application uses:

- React.
- TypeScript.
- Vite.
- ethers.js.
- React Router.
- Lucide React.
- CSS.

The development server is started using:

```bash
npm run dev
```

The production build command is:

```bash
npm run build
```

The production build output is:

```text
frontend/dist/
```

## Frontend Package Configuration

The build script executes:

```bash
tsc -b && vite build
```

This means TypeScript project compilation happens before Vite generates the production build.

**Result:** Frontend project initialized.

---

# 9. React and TypeScript Implementation

The frontend was extended to include wallet connectivity and blockchain data retrieval.

The main application file is:

```text
frontend/src/App.tsx
```

The contract configuration is:

```text
frontend/src/contracts/addresses.ts
```

The main stylesheet is:

```text
frontend/src/index.css
```

The application contains the following major interface sections:

- Dashboard.
- Invoices.
- Payments.
- Activity.

The invoice, payment, and activity records are represented using TypeScript types.

## InvoiceRecord

```tsx
type InvoiceRecord = {
  id: string;
  businessId: string;
  payee: string;
  amount: string;
  dueAt: number;
  createdAt: number;
  status: number;
  payer: string;
  paidAt: number;
  transactionHash: string;
  blockNumber: number;
};
```

## PaymentRecord

```tsx
type PaymentRecord = {
  invoiceId: string;
  payer: string;
  payee: string;
  token: string;
  amount: string;
  transactionHash: string;
  blockNumber: number;
};
```

## ActivityRecord

```tsx
type ActivityRecord = {
  id: string;
  type: "invoice" | "payment";
  description: string;
  amount: string;
  timestamp: number;
  transactionHash: string;
  blockNumber: number;
};
```

**Result:** Frontend data structures implemented.

---

# 10. MetaMask Integration

MetaMask integration was implemented using:

```tsx
window.ethereum
```

The frontend requests wallet access and reads connected accounts.

The application also listens for wallet events:

```tsx
window.ethereum.on(
  "accountsChanged",
  handleAccountsChanged
);
```

And:

```tsx
window.ethereum.on(
  "chainChanged",
  handleChainChanged
);
```

The frontend updates the connected account and wallet data when account or network changes occur.

Wallet functionality includes:

- Connect wallet.
- Read connected account.
- Display wallet address.
- Switch wallet account.
- Detect account changes.
- Detect chain changes.
- Refresh wallet balances.
- Disconnect wallet when accounts are unavailable.

## Issue: MetaMask User Rejection

During account switching, the browser console displayed:

```text
Switch account error:
{
  code: 4001,
  message: "User rejected the request."
}
```

### Investigation

The error was generated by MetaMask.

It indicates that the wallet user rejected or cancelled the permission request.

It was not evidence of a smart contract execution failure.

### Resolution

The frontend retains error handling for rejected wallet permission requests.

**Result:** Wallet integration implemented; user rejection handled as a wallet interaction error.

---

# 11. Wallet Account and Network Handling

The frontend uses an account-switching function that requests wallet permissions.

The relevant method is:

```tsx
await window.ethereum.request({
  method: "wallet_requestPermissions",
  params: [{ eth_accounts: {} }],
});
```

The selected account is subsequently retrieved using:

```tsx
const accounts = await window.ethereum.request({
  method: "eth_accounts",
}) as string[];
```

The selected wallet address is stored in React state.

The application also reloads wallet data when the account or chain changes.

**Result:** Account and chain change listeners implemented.

---

# 12. Frontend Build Errors

During development, the TypeScript production build reported several errors.

## Error 1: Unused Variables

The build reported TS6133 errors for state variables including:

```text
invoices
payments
activities
dataLoading
dataError
lastUpdated
```

### Cause

These variables had been declared in React state but were not yet referenced by the rendering logic.

### Correction

The invoice, payment, and activity rendering functions were added to consume these state variables.

The loading, error, and last-updated states were also integrated into the page interfaces.

**Result:** Rendering logic added for the declared state.

## Error 2: Missing Identifiers

The build also reported errors including:

```text
Cannot find name 'pageTitle'.
Cannot find name 'renderInvoices'.
Cannot find name 'renderPayments'.
Cannot find name 'renderActivity'.
```

### Cause

The main JSX referenced page-specific values and rendering functions that had not yet been defined in the appropriate component scope.

### Correction

The page title mapping and rendering functions were added inside the `App` component, after the workspace-loading effect and before the main component return.

The page title uses the active navigation state:

```tsx
const pageTitle = {
  dashboard: "Dashboard",
  invoices: "Invoices",
  payments: "Payments",
  activity: "Activity",
}[activePage];
```

The corresponding rendering functions were added:

```tsx
const renderInvoices = () => (...);

const renderPayments = () => (...);

const renderActivity = () => (...);
```

The main JSX then conditionally renders the relevant page.

**Result:** Missing page rendering functions and title mapping added.

---

# 13. React Rendering and Vite HMR Issues

During frontend development, browser errors included:

```text
Uncaught ReferenceError: activePage is not defined
```

And:

```text
Uncaught ReferenceError: pageTitle is not defined
```

Vite also reported dynamic module and MIME-related errors during intermediate hot-module reloads.

### Investigation

The errors appeared during repeated frontend edits and HMR reloads.

The application structure was inspected using:

```bash
sed -n '250,480p' frontend/src/App.tsx
```

The component was also checked for:

- Active navigation state.
- Page title definition.
- Rendering helper definitions.
- Main JSX placement.
- Component closing braces.

The final inspected component contained:

```tsx
const [activePage, setActivePage] = useState<
  "dashboard" | "invoices" | "payments" | "activity"
>("dashboard");
```

The page title and rendering functions were placed inside the component scope.

### Resolution

The component structure was checked and the missing page helpers were added in the correct location.

The browser was refreshed after the changes.

### Browser Console Warnings

Additional browser console messages included:

```text
contentscript.js
deprecated APIs
MaxListenersExceededWarning
ObjectMultiplex orphaned data
```

These were treated as browser-extension or wallet-library noise rather than confirmed PaySure contract errors.

**Result:** The page rendering structure was corrected and the invoice page subsequently loaded successfully.

---

# 14. Invoice Data Retrieval

The frontend uses ethers.js to retrieve invoice records from the blockchain.

The JSON-RPC provider is created using:

```tsx
const provider = new JsonRpcProvider(
  QDAY_TESTNET.rpcUrl
);
```

The invoice contract is instantiated using:

```tsx
const invoiceContract = new Contract(
  QDAY_TESTNET.contracts.invoiceRegistry,
  INVOICE_ABI,
  provider
);
```

The settlement contract is instantiated using:

```tsx
const settlementContract = new Contract(
  QDAY_TESTNET.contracts.paymentSettlement,
  SETTLEMENT_ABI,
  provider
);
```

The frontend obtains the latest block:

```tsx
const latestBlock = await provider.getBlockNumber();
```

It then retrieves historical events using `queryFilter`.

---

# 15. Historical Blockchain Scanning Problem

## Initial Problem

The All Invoices page remained stuck displaying:

```text
Loading...
```

The frontend was not completing its blockchain data retrieval.

### Investigation

The `loadWorkspaceData` function was inspected.

The event retrieval helper contained:

```tsx
let startBlock = 0;
let chunkSize = 2000;
```

The frontend therefore started scanning from the beginning of the blockchain.

### Deployment Block Discovery

The Foundry deployment records were inspected:

```bash
grep -R -n -E \
'"contractName"|"contractAddress"|"blockNumber"|"transactionHash"' \
broadcast/
```

The deployment records showed:

```text
InvoiceRegistry deployment block:
0x45978d
```

Decimal:

```text
4560781
```

The current block at that stage was approximately:

```text
4570152
```

Therefore, the application only needed to inspect the blocks following the contract deployment rather than millions of earlier blocks.

### Correction

The starting block was changed from:

```tsx
let startBlock = 0;
```

To:

```tsx
let startBlock = 4560781;
```

**Result:** Unnecessary historical scanning eliminated.

---

# 16. QDay RPC Block-Range Limitation

After identifying the deployment block, a historical log query was executed:

```bash
cast logs \
  --rpc-url https://rpc-test.qday.info \
  --address 0x2D9cfc8265867Ce4edCa8a7fdAF6a271e4D5b621 \
  --from-block 4560781 \
  --to-block latest
```

## Error Encountered

The RPC returned:

```text
Error: server returned an error response:
error code -32000:
block range too large, max range: 1000
```

### Root Cause

QDay RPC restricts the maximum block range of an individual historical log request to 1,000 blocks.

The frontend's initial 2,000-block chunk exceeded that limit.

### Correction

The event retrieval chunk size was reduced:

```tsx
let chunkSize = 1000;
```

The adaptive retry logic was retained:

```tsx
catch (err) {
  if (chunkSize <= 1) throw err;

  chunkSize = Math.max(
    1,
    Math.floor(chunkSize / 2)
  );
}
```

The retrieval function now reduces the query range further if the RPC rejects a request.

**Result:** Event retrieval adapted to the QDay RPC range limit.

---

# 17. Event Retrieval Optimization

The frontend event retrieval helper now begins at the deployment block and queries events in batches.

The relevant structure is:

```tsx
const readEvents = async (
  contract: Contract,
  eventName: string
): Promise<any[]> => {
  const allLogs: any[] = [];

  let startBlock = 4560781;
  let chunkSize = 1000;

  while (startBlock <= latestBlock) {
    const endBlock = Math.min(
      startBlock + chunkSize - 1,
      latestBlock
    );

    try {
      const filter = contract.filters[eventName]();

      const logs = await contract.queryFilter(
        filter,
        startBlock,
        endBlock
      );

      allLogs.push(...logs);

      startBlock = endBlock + 1;
    } catch (err) {
      if (chunkSize <= 1) throw err;

      chunkSize = Math.max(
        1,
        Math.floor(chunkSize / 2)
      );
    }
  }

  return allLogs;
};
```

The application retrieves invoice and payment events concurrently:

```tsx
const [invoiceLogs, paymentLogs] = await Promise.all([
  readEvents(invoiceContract, "InvoiceCreated"),
  readEvents(settlementContract, "PaymentSettled"),
]);
```

### Important Observation

A query over the last 152 blocks returned no visible logs. That did not establish that no earlier invoices existed; it only applied to the queried block range.

The deployment-block-to-latest-block query was the relevant historical range.

**Result:** Frontend historical event retrieval implemented and subsequently verified by invoice display.

---

# 18. Invoice State and Data Formatting

After retrieving invoice creation events, the frontend reads the current invoice state.

The relevant contract call is:

```tsx
const invoice = await invoiceContract.getInvoice(
  invoiceId
);
```

The frontend extracts:

- Invoice ID.
- Business ID.
- Payee.
- Amount.
- Due date.
- Creation timestamp.
- Status.
- Payer.
- Payment timestamp.

The amount is formatted using:

```tsx
formatUnits(
  invoice.amount,
  QDAY_TESTNET.paymentToken.decimals
)
```

The frontend also stores the transaction hash and block number from the event log.

### Current Considerations

The frontend's status display assumes:

```text
2 = Paid
1 = Pending
Other = Unknown
```

This mapping must be checked against the actual Solidity enum declaration before being treated as definitive.

The invoice with ID 1 displayed `No due date`. The exact zero-timestamp handling should be checked against the contract's `dueAt` semantics.

**Result:** Invoice state retrieval and formatting implemented; enum mapping remains a verification item.

---

# 19. Invoice Listing Interface

The All Invoices page was implemented to display actual blockchain data.

The page includes:

- Invoice ID.
- Payee address.
- Amount.
- Due date.
- Status.
- Transaction explorer link.
- Refresh button.
- Last-updated timestamp.

The interface uses loading and error states.

The CSS includes styling for:

- Data tables.
- Status badges.
- Empty states.
- Activity rows.
- Explorer links.
- Responsive layouts.
- Page toolbars.
- Mobile behavior.

### Verified Result

The frontend successfully displayed:

```text
# Invoices

QDay Aevum

Wallet connected successfully.

All Invoices

Invoices recorded on the QDay blockchain.
```

The invoice table displayed:

| Invoice | Payee | Amount | Due Date | Status |
|---|---|---|---|---|
| #1 | `0x4699...dc1a` | 125.0 tUSD8 | No due date | Pending |

The transaction was linked to:

```text
0x6034076faa1d578e4ce1d865e7546be93947247db6ba428a81dea98b96a98d96
```

The page also displayed:

```text
Last updated: 9:08:31 AM
```

### Significance

This was the first clearly confirmed frontend milestone showing real on-chain invoice information rather than mock data.

**Result:** Invoice listing successfully verified.

---

# 20. Payments and Activity Interfaces

The frontend contains separate rendering functions for:

```tsx
renderPayments()
renderActivity()
```

Payment records are derived from `PaymentSettled` events.

The payment event ABI is:

```solidity
event PaymentSettled(
    uint256 indexed invoiceId,
    address indexed payer,
    address indexed payee,
    address token,
    uint256 amount
);
```

The frontend maps the event into a `PaymentRecord`.

The activity history combines invoice and payment records.

### Remaining Verification

The implementation exists, but the complete payment and activity page behavior has not been independently confirmed in the recorded browser output.

Further testing should confirm:

- A successful payment appears in the Payments page.
- The payment is associated with the correct invoice.
- The activity history contains both invoice and payment events.
- Timestamps are correct.
- Records are sorted chronologically.

**Result:** Payment and activity rendering implemented; end-to-end verification remains.

---

# 21. GitHub Repository Preparation

The frontend was prepared for publication using the GitHub repository:

```text
syed-ghufran-hassan/paysure-decentralized-invoice-payments
```

The repository is public.

The local project directory used during development was:

```text
~/Downloads/mvp/paysure-qday
```

The GitHub repository name differs from the local directory name.

This distinction became important when configuring the GitHub Pages URL.

---

# 22. Vite GitHub Pages Configuration

## Initial Configuration

The original Vite configuration was:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
```

This configuration did not define the repository-specific GitHub Pages base path.

### Issue

A GitHub Pages project site is hosted under a repository subpath.

Without the correct Vite base path, generated asset references may point to the wrong location.

## Environment Variable Proposal

An environment-dependent Vite configuration was initially proposed.

However, the project requirement was to avoid environment variables in the Vite configuration.

### Final Configuration

The fixed repository path was selected:

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: '/paysure-decentralized-invoice-payments/',
})
```

### Result

The Vite configuration now explicitly uses the GitHub repository path.

No environment variables are required for the base path.

**Status:** Completed.

---

# 23. GitHub Actions Workflow

The deployment workflow was created at:

```text
.github/workflows/deploy.yml
```

The workflow was designed to:

1. Check out the source repository.
2. Set up Node.js.
3. Configure GitHub Pages.
4. Install frontend dependencies.
5. Build the React frontend.
6. Upload the build artifact.
7. Deploy the artifact to GitHub Pages.

## Initial Dependency Installation

The first workflow version used:

```yaml
- name: Install dependencies
  working-directory: frontend
  run: npm ci
```

### Change

The installation command was changed to:

```yaml
- name: Install dependencies
  working-directory: frontend
  run: npm install
```

This was done at the user's request.

## Node.js Configuration

The workflow was configured to use:

```yaml
node-version: 22
```

## Final Workflow

The workflow was updated to use the following structure:

```yaml
name: Deploy PaySure to GitHub Pages

on:
  push:
    branches:
      - main

  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: github-pages
  cancel-in-progress: true

jobs:
  build:
    name: Build PaySure Frontend
    runs-on: ubuntu-latest

    permissions:
      contents: read
      pages: read

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Configure GitHub Pages
        uses: actions/configure-pages@v5

      - name: Install dependencies
        working-directory: frontend
        run: npm install

      - name: Build frontend
        working-directory: frontend
        run: npm run build

      - name: Upload GitHub Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: frontend/dist

  deploy:
    name: Deploy to GitHub Pages
    runs-on: ubuntu-latest

    needs: build

    permissions:
      pages: write
      id-token: write

    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      - name: Deploy GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

**Result:** Updated deployment workflow implemented and subsequently reported successful.

---

# 24. Initial GitHub Pages Deployment Failure

The first deployment reached the deployment job and successfully found the uploaded artifact.

The log showed:

```text
Fetching artifact metadata for "github-pages"
Found 1 artifact(s)
```

However, GitHub failed to create the deployment.

## Error Encountered

```text
Error: Creating Pages deployment failed

Error: HttpError: Not Found

Error: Failed to create deployment (status: 404)
```

The error also included:

```text
Ensure GitHub Pages has been enabled
```

### Investigation

The repository's GitHub Pages configuration was inspected.

The user confirmed:

- Repository visibility: Public.
- GitHub Pages source: GitHub Actions.

The deployment error was therefore not caused by the repository being private or the Pages source being configured as branch deployment.

### Additional Checks

The following repository-level settings were investigated:

- GitHub Pages configuration.
- Workflow permissions.
- GitHub Pages deployment environment.
- Deployment job permissions.

### Resolution Attempt

The workflow was updated to explicitly configure Pages using:

```yaml
- name: Configure GitHub Pages
  uses: actions/configure-pages@v5
```

The build and deployment jobs were separated.

Deployment-specific permissions were explicitly added:

```yaml
permissions:
  pages: write
  id-token: write
```

The GitHub Pages environment was configured as:

```yaml
environment:
  name: github-pages
  url: ${{ steps.deployment.outputs.page_url }}
```

**Result:** The user subsequently reported successful deployment.

The precise server-side cause of the earlier 404 was not independently established.

---

# 25. Deployment Configuration Correction

The final deployment configuration includes:

```yaml
uses: actions/configure-pages@v5
```

The artifact is uploaded using:

```yaml
uses: actions/upload-pages-artifact@v3
```

The deployment is performed using:

```yaml
uses: actions/deploy-pages@v4
```

The production build output is:

```text
frontend/dist
```

The workflow triggers on:

```yaml
on:
  push:
    branches:
      - main

  workflow_dispatch:
```

This provides automatic deployment after changes are pushed to `main` and supports manual workflow execution.

**Result:** GitHub Actions deployment completed successfully.

---

# 26. Successful GitHub Pages Deployment

After the workflow changes, the user confirmed that deployment succeeded.

The published frontend is:

```text
https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/
```

The GitHub repository is:

```text
https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments
```

### Deployment Architecture

```text
Developer
    |
    v
GitHub Repository
    |
    v
Push to main
    |
    v
GitHub Actions
    |
    +--> Checkout
    |
    +--> Setup Node.js 22
    |
    +--> Configure GitHub Pages
    |
    +--> npm install
    |
    +--> npm run build
    |
    +--> Upload frontend/dist
    |
    v
GitHub Pages Deployment
    |
    v
Public PaySure Frontend
    |
    v
MetaMask / ethers.js
    |
    v
QDay Aevum Testnet
    |
    +--> PayeeRegistry
    |
    +--> InvoiceRegistry
    |
    +--> PaymentSettlement
    |
    +--> tUSD8
```

### Important Architecture Clarification

GitHub Pages hosts the frontend only.

The Solidity contracts remain deployed on QDay Aevum Testnet.

The frontend communicates with QDay through the public RPC endpoint.

GitHub Pages does not execute Solidity contracts or replace the blockchain.

**Result:** Public frontend deployment completed.

---

# 27. Final Verified Application State

The user confirmed that the application was successfully deployed and working.

The following invoice was displayed from blockchain data:

| Property | Value |
|---|---|
| Invoice ID | 1 |
| Payee | `0x4699...dc1a` |
| Amount | 125.0 tUSD8 |
| Due Date | No due date |
| Status | Pending |
| Transaction | `0x6034076faa1d578e4ce1d865e7546be93947247db6ba428a81dea98b96a98d96` |

The application also displayed:

```text
Wallet connected successfully.
```

And:

```text
Last updated: 9:08:31 AM
```

This verifies that the public frontend can retrieve and display an existing invoice from QDay Aevum Testnet.

---

# 28. Complete Issues and Resolutions Summary

| No. | Component | Issue | Resolution | Result |
|---|---|---|---|---|
| 1 | Frontend | Unused TypeScript state variables | Added rendering logic using the states | Addressed |
| 2 | Frontend | Missing `pageTitle` | Added page title mapping | Addressed |
| 3 | Frontend | Missing page rendering functions | Added invoice, payment, and activity helpers | Addressed |
| 4 | Frontend | `activePage` runtime reference error | Inspected component state and scope during HMR debugging | Addressed in final UI |
| 5 | Frontend | `pageTitle` runtime reference error | Corrected component helper placement | Addressed in final UI |
| 6 | Frontend | Vite dynamic module/MIME errors during edits | Inspected component structure and refreshed after corrections | Intermediate issue |
| 7 | Wallet | MetaMask error 4001 | Identified as user-rejected permission request | Understood and handled |
| 8 | Blockchain | Invoice page stuck on Loading | Investigated historical event retrieval | Resolved |
| 9 | Blockchain | Scanning from block zero | Started scanning from block 4,560,781 | Resolved |
| 10 | RPC | Maximum log range of 1,000 blocks | Reduced chunk size to 1,000 | Addressed |
| 11 | Frontend | Excessive historical RPC requests | Added deployment-block starting point | Addressed |
| 12 | Frontend | Token amount formatting | Used six-decimal token configuration and `formatUnits` | Implemented |
| 13 | Hosting | Incorrect project-site asset base path risk | Added fixed Vite base path | Addressed |
| 14 | CI/CD | `npm ci` requested to be replaced | Changed to `npm install` | Completed |
| 15 | CI/CD | GitHub Pages deployment HTTP 404 | Added explicit Pages configuration and deployment permissions | Deployment subsequently succeeded |
| 16 | Browser | Extension-related console warnings | Distinguished from confirmed application errors | Investigated |

---

# 29. Remaining Testing and Development

The current deployment is a successful testnet frontend deployment, but additional validation is needed before declaring every application feature complete.

## 29.1 Smart Contract Testing

Recommended verification:

- Invoice creation authorization.
- Payee validation.
- Invoice amount validation.
- Invoice state transitions.
- Payment settlement correctness.
- Token approval requirements.
- Insufficient token balance handling.
- Repeated payment prevention.
- Payment replay protection.
- Unauthorized settlement attempts.
- Correct event emission.
- Invalid invoice handling.
- Reentrancy and external-call safety.
- Access-control validation.

These are recommended test areas, not claims that vulnerabilities have been found.

## 29.2 Frontend Testing

Recommended verification:

- Connect and disconnect wallet.
- Change MetaMask account.
- Change blockchain network.
- Create an invoice.
- Retrieve newly created invoice.
- Approve the payment token.
- Pay an invoice.
- Verify payment settlement.
- Verify updated invoice status.
- Verify payment history.
- Verify activity history.
- Test rejected transactions.
- Test insufficient token balances.
- Test empty invoice history.
- Test RPC errors.
- Test refresh behavior.

## 29.3 Performance Improvements

The current event retrieval implementation reads block timestamps for invoice and payment activity.

The current implementation performs block timestamp retrieval sequentially.

For larger histories, this could become a performance bottleneck.

Potential improvement:

- Cache block timestamps by block number.
- Fetch distinct block timestamps concurrently with controlled concurrency.
- Avoid duplicate block reads.
- Add pagination.
- Consider a backend indexer if the application grows substantially.

## 29.4 Invoice Status Validation

The frontend currently assumes:

```text
Status 2 = Paid
Status 1 = Pending
```

This mapping must be compared against the actual Solidity enum.

## 29.5 Production Readiness

Before mainnet deployment:

- Complete a security audit.
- Validate contract access controls.
- Test token transfer edge cases.
- Review upgradeability, if applicable.
- Verify all event signatures against deployed ABIs.
- Review transaction failure handling.
- Confirm token decimals and payment accounting.
- Perform complete end-to-end testing.

---

# 30. Final Project Milestone

PaySure has completed the following major development milestones:

1. Solidity smart contracts deployed to QDay Aevum Testnet.
2. Contract addresses and network configuration integrated into the frontend.
3. React and TypeScript frontend implemented.
4. MetaMask wallet integration implemented.
5. Blockchain invoice event retrieval implemented.
6. Historical event retrieval optimized using the contract deployment block.
7. QDay RPC 1,000-block range restriction handled.
8. Invoice state successfully retrieved through `getInvoice()`.
9. Actual invoice information displayed in the frontend.
10. GitHub Actions workflow configured.
11. GitHub Pages deployment successfully completed.
12. Public frontend URL made available.

## Current Deployment

**Live Frontend:**

https://syed-ghufran-hassan.github.io/paysure-decentralized-invoice-payments/

**GitHub Repository:**

https://github.com/syed-ghufran-hassan/paysure-decentralized-invoice-payments

**QDay Explorer:**

https://explorer-test.qday.info/

**Network:** QDay Aevum Testnet  
**Chain ID:** 44005

---

**Final Status: PaySure's smart contracts are deployed to QDay Aevum Testnet, the React frontend successfully retrieves and displays on-chain invoice information, and the frontend has been published through GitHub Actions and GitHub Pages.**

The remaining work is broader smart contract validation, payment-flow verification, and production-readiness testing.
