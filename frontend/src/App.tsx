import { useCallback, useEffect, useState } from "react";
import {
  BrowserProvider,
  Contract,
  JsonRpcProvider,
  formatEther,
  formatUnits,
} from "ethers";
import {
  Wallet,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  FileText,
  CreditCard,
  Activity,
  Copy,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  CircleDollarSign,
} from "lucide-react";

import { QDAY_TESTNET } from "./contracts/addresses";

declare global {
  interface Window {
    ethereum?: {
      request: (args: {
        method: string;
        params?: unknown[];
      }) => Promise<unknown>;
      on: (event: string, callback: (...args: unknown[]) => void) => void;
      removeListener: (
        event: string,
        callback: (...args: unknown[]) => void
      ) => void;
    };
  }
}

const TOKEN_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
];

const INVOICE_ABI = [
  "event InvoiceCreated(uint256 indexed invoiceId, bytes32 indexed businessId, address indexed payee, uint256 amount, uint64 dueAt, bytes32 memoHash)",

  "function getInvoice(uint256 invoiceId) view returns (tuple(uint256 id, bytes32 businessId, address payee, uint256 amount, uint64 dueAt, bytes32 memoHash, uint64 createdAt, uint8 status, address payer, uint64 paidAt))",
];

const SETTLEMENT_ABI = [
  "event PaymentSettled(uint256 indexed invoiceId, address indexed payer, address indexed payee, address token, uint256 amount)",
];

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

type PaymentRecord = {
  invoiceId: string;
  payer: string;
  payee: string;
  token: string;
  amount: string;
  transactionHash: string;
  blockNumber: number;
};

type ActivityRecord = {
  id: string;
  type: "invoice" | "payment";
  description: string;
  amount: string;
  timestamp: number;
  transactionHash: string;
  blockNumber: number;
};

function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);

  const [tokenBalance, setTokenBalance] = useState("0");
  const [nativeBalance, setNativeBalance] = useState("0");
  const [tokenSymbol, setTokenSymbol] = useState("tUSD8");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [copied, setCopied] = useState(false);

     const [activePage, setActivePage] = useState<
  "dashboard" | "invoices" | "payments" | "activity"
>("dashboard");

const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
const [payments, setPayments] = useState<PaymentRecord[]>([]);
const [activities, setActivities] = useState<ActivityRecord[]>([]);

const [dataLoading, setDataLoading] = useState(false);
const [dataError, setDataError] = useState("");
const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const isCorrectNetwork = chainId === QDAY_TESTNET.chainId;

  const shortAddress = (address: string) =>
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  const loadWalletData = useCallback(async (address: string) => {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed.");
  }

  const provider = new BrowserProvider(window.ethereum);

  const network = await provider.getNetwork();
  const currentChainId = Number(network.chainId);

  setChainId(currentChainId);

  if (currentChainId !== QDAY_TESTNET.chainId) {
    setTokenBalance("0");
    setNativeBalance("0");
    return;
  }

  const token = new Contract(
    QDAY_TESTNET.contracts.paymentToken,
    TOKEN_ABI,
    provider
  );

  const [rawTokenBalance, rawNativeBalance, decimals, symbol] =
    await Promise.all([
      token.balanceOf(address),
      provider.getBalance(address),
      token.decimals(),
      token.symbol(),
    ]);

  setTokenBalance(
    Number(formatUnits(rawTokenBalance, Number(decimals))).toLocaleString(
      "en-US",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )
  );

  setNativeBalance(
    Number(formatEther(rawNativeBalance)).toLocaleString("en-US", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    })
  );

  setTokenSymbol(symbol);
}, []);

  const switchToQDay = async () => {
    if (!window.ethereum) {
      throw new Error("Please install MetaMask to continue.");
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: QDAY_TESTNET.chainIdHex }],
      });
    } catch (switchError: unknown) {
      const errorCode = (
        switchError as { code?: number }
      ).code;

      if (errorCode === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: QDAY_TESTNET.chainIdHex,
              chainName: QDAY_TESTNET.chainName,
              rpcUrls: [QDAY_TESTNET.rpcUrl],
              blockExplorerUrls: [QDAY_TESTNET.explorerUrl],
              nativeCurrency: QDAY_TESTNET.nativeCurrency,
            },
          ],
        });
      } else {
        throw switchError;
      }
    }
  };

  const connectWallet = async () => {
  try {
    setError("");

    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    await switchToQDay();

    // Request wallet access.
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    }) as string[];

    if (!accounts.length) {
      throw new Error("No MetaMask account selected.");
    }

    await loadWalletData(accounts[0]);
    setWalletAddress(accounts[0]);
setSuccess("Wallet connected successfully.");
  } catch (err: unknown) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to connect wallet."
    );
  }
};

  const disconnectWallet = () => {
    // This clears the dApp's local connection state.
    // MetaMask itself remains connected to the site until access is revoked there.
    setWalletAddress("");
    setTokenBalance("0");
    setNativeBalance("0");
    setError("");
    
    setSuccess("Wallet disconnected from the PaySure interface.");
  };

 const switchWalletAccount = async () => {
  try {
    setError("");
    

    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    // Ask MetaMask to expose the account permissions.
    await window.ethereum.request({
      method: "wallet_requestPermissions",
      params: [{ eth_accounts: {} }],
    });

    // Read the currently selected account.
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    }) as string[];

    if (!accounts.length) {
      throw new Error("No MetaMask account is connected.");
    }

    setWalletAddress(accounts[0]);

    await loadWalletData(accounts[0]);

    setSuccess("Wallet account updated.");

  } catch (err: unknown) {
    console.error("Switch account error:", err);

    setError(
      err instanceof Error
        ? err.message
        : "Unable to switch account."
    );
  }
};

  const refreshBalances = async () => {
    if (!walletAddress) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await loadWalletData(walletAddress);
      setSuccess("Wallet balances refreshed.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to refresh balances."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = async () => {
    if (!walletAddress) return;

    await navigator.clipboard.writeText(walletAddress);
    setCopied(true);

    setTimeout(() => setCopied(false), 1800);
  };

  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0] as string[];

      if (!accounts || accounts.length === 0) {
        disconnectWallet();
        return;
      }

      setWalletAddress(accounts[0]);
setError("");
setSuccess("Wallet account changed successfully.");

 
      void loadWalletData(accounts[0]).catch((err: unknown) => {
        setError(
          err instanceof Error ? err.message : "Unable to load wallet data."
        );
      });
    };

    const handleChainChanged = (...args: unknown[]) => {
  const nextChainId = Number.parseInt(String(args[0]), 16);

  setChainId(nextChainId);

  if (walletAddress) {
    void loadWalletData(walletAddress).catch((err: unknown) => {
      setError(
        err instanceof Error ? err.message : "Unable to load wallet data."
      );
    });
  }
};

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );
      window.ethereum?.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
 }, [loadWalletData, walletAddress]);
 const loadWorkspaceData = async () => {
  setDataLoading(true);
  setDataError("");

  try {
    const provider = new JsonRpcProvider(QDAY_TESTNET.rpcUrl);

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

    const latestBlock = await provider.getBlockNumber();

    // Read blockchain events in manageable block ranges.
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

          chunkSize = Math.max(1, Math.floor(chunkSize / 2));
        }
      }

      return allLogs;
    };

    const [invoiceLogs, paymentLogs] = await Promise.all([
      readEvents(invoiceContract, "InvoiceCreated"),
      readEvents(settlementContract, "PaymentSettled"),
    ]);

    // Read the current invoice state for every created invoice.
    const invoiceResults: InvoiceRecord[] = await Promise.all(
      invoiceLogs.map(async (log: any) => {
        const invoiceId = log.args.invoiceId.toString();
        const invoice = await invoiceContract.getInvoice(invoiceId);

        return {
          id: invoice.id.toString(),
          businessId: invoice.businessId,
          payee: invoice.payee,
          amount: formatUnits(
            invoice.amount,
            QDAY_TESTNET.paymentToken.decimals
          ),
          dueAt: Number(invoice.dueAt),
          createdAt: Number(invoice.createdAt),
          status: Number(invoice.status),
          payer: invoice.payer,
          paidAt: Number(invoice.paidAt),
          transactionHash: log.transactionHash,
          blockNumber: log.blockNumber,
        };
      })
    );

    // Read successful payment settlement events.
    const paymentResults: PaymentRecord[] = paymentLogs.map(
      (log: any) => ({
        invoiceId: log.args.invoiceId.toString(),
        payer: log.args.payer,
        payee: log.args.payee,
        token: log.args.token,
        amount: formatUnits(
          log.args.amount,
          QDAY_TESTNET.paymentToken.decimals
        ),
        transactionHash: log.transactionHash,
        blockNumber: log.blockNumber,
      })
    );

    // Build activity history using the corresponding block timestamps.
    const activityResults: ActivityRecord[] = [];

    for (const invoice of invoiceResults) {
      const block = await provider.getBlock(invoice.blockNumber);

      activityResults.push({
        id: `invoice-${invoice.id}`,
        type: "invoice",
        description: `Invoice #${invoice.id} created`,
        amount: invoice.amount,
        timestamp: block?.timestamp ?? invoice.createdAt,
        transactionHash: invoice.transactionHash,
        blockNumber: invoice.blockNumber,
      });
    }

    for (const payment of paymentResults) {
      const block = await provider.getBlock(payment.blockNumber);

      activityResults.push({
        id: `payment-${payment.transactionHash}`,
        type: "payment",
        description: `Invoice #${payment.invoiceId} payment settled`,
        amount: payment.amount,
        timestamp: block?.timestamp ?? 0,
        transactionHash: payment.transactionHash,
        blockNumber: payment.blockNumber,
      });
    }

    invoiceResults.sort(
      (a, b) => b.blockNumber - a.blockNumber
    );

    paymentResults.sort(
      (a, b) => b.blockNumber - a.blockNumber
    );

    activityResults.sort(
      (a, b) => b.blockNumber - a.blockNumber
    );

    setInvoices(invoiceResults);
    setPayments(paymentResults);
    setActivities(activityResults);
    setLastUpdated(new Date());

  } catch (err: unknown) {
    console.error("Workspace data loading error:", err);

    setDataError(
      err instanceof Error
        ? err.message
        : "Unable to load blockchain records."
    );
  } finally {
    setDataLoading(false);
  }
};

useEffect(() => {
  void loadWorkspaceData();
}, []);

const pageTitle = {
  dashboard: "Dashboard",
  invoices: "Invoices",
  payments: "Payments",
  activity: "Activity",
}[activePage];

const renderInvoices = () => (
  <section className="page-section">
    <div className="page-toolbar">
      <div>
        <h2>All Invoices</h2>
        <p>Invoices recorded on the QDay blockchain.</p>
      </div>

      <button
        className="refresh-button"
        onClick={() => void loadWorkspaceData()}
        disabled={dataLoading}
      >
        <RefreshCw size={16} />
        {dataLoading ? "Loading..." : "Refresh"}
      </button>
    </div>

    {dataError && <div className="alert alert-error">{dataError}</div>}

    {dataLoading ? (
      <div className="page-empty">Loading invoices from blockchain...</div>
    ) : invoices.length === 0 ? (
      <div className="panel page-empty">
        <FileText size={32} />
        <h3>No invoices found</h3>
        <p>No invoice creation events have been found on QDay.</p>
      </div>
    ) : (
      <div className="panel table-panel">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Payee</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Transaction</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>#{invoice.id}</td>

                  <td className="mono">
                    {shortAddress(invoice.payee)}
                  </td>

                  <td>
                    {invoice.amount} {tokenSymbol}
                  </td>

                  <td>
                    {invoice.dueAt
                      ? new Date(invoice.dueAt * 1000).toLocaleDateString()
                      : "No due date"}
                  </td>

                  <td>
                    <span
                      className={`status-pill ${
                        invoice.status === 2 ? "paid" : "pending"
                      }`}
                    >
                      {invoice.status === 2
                        ? "Paid"
                        : invoice.status === 1
                          ? "Pending"
                          : "Unknown"}
                    </span>
                  </td>

                  <td>
                    <a
                      className="table-link"
                      href={`${QDAY_TESTNET.explorerUrl}/tx/${invoice.transactionHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View <ExternalLink size={13} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {lastUpdated && (
      <p className="last-updated">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </p>
    )}
  </section>
);

const renderPayments = () => (
  <section className="page-section">
    <div className="page-toolbar">
      <div>
        <h2>Settled Payments</h2>
        <p>Successful payment settlements recorded on-chain.</p>
      </div>

      <button
        className="refresh-button"
        onClick={() => void loadWorkspaceData()}
        disabled={dataLoading}
      >
        <RefreshCw size={16} />
        {dataLoading ? "Loading..." : "Refresh"}
      </button>
    </div>

    {dataError && <div className="alert alert-error">{dataError}</div>}

    {dataLoading ? (
      <div className="page-empty">Loading payments from blockchain...</div>
    ) : payments.length === 0 ? (
      <div className="panel page-empty">
        <CreditCard size={32} />
        <h3>No payments found</h3>
        <p>No successful payment settlement events have been found.</p>
      </div>
    ) : (
      <div className="panel table-panel">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Payer</th>
                <th>Payee</th>
                <th>Amount</th>
                <th>Token</th>
                <th>Transaction</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment) => (
                <tr key={payment.transactionHash}>
                  <td>#{payment.invoiceId}</td>

                  <td className="mono">
                    {shortAddress(payment.payer)}
                  </td>

                  <td className="mono">
                    {shortAddress(payment.payee)}
                  </td>

                  <td>
                    {payment.amount} {tokenSymbol}
                  </td>

                  <td className="mono">
                    {shortAddress(payment.token)}
                  </td>

                  <td>
                    <a
                      className="table-link"
                      href={`${QDAY_TESTNET.explorerUrl}/tx/${payment.transactionHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View <ExternalLink size={13} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {lastUpdated && (
      <p className="last-updated">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </p>
    )}
  </section>
);

const renderActivity = () => (
  <section className="page-section">
    <div className="page-toolbar">
      <div>
        <h2>Recent Activity</h2>
        <p>Invoice creation and payment settlement history.</p>
      </div>

      <button
        className="refresh-button"
        onClick={() => void loadWorkspaceData()}
        disabled={dataLoading}
      >
        <RefreshCw size={16} />
        {dataLoading ? "Loading..." : "Refresh"}
      </button>
    </div>

    {dataError && <div className="alert alert-error">{dataError}</div>}

    {dataLoading ? (
      <div className="page-empty">Loading blockchain activity...</div>
    ) : activities.length === 0 ? (
      <div className="panel page-empty">
        <Activity size={32} />
        <h3>No activity found</h3>
        <p>Blockchain activity will appear here when invoices are created or paid.</p>
      </div>
    ) : (
      <div className="panel activity-panel">
        {activities.map((item) => (
          <div className="activity-row" key={item.id}>
            <div className="activity-icon">
              {item.type === "invoice" ? (
                <FileText size={20} />
              ) : (
                <CreditCard size={20} />
              )}
            </div>

            <div className="activity-copy">
              <strong>{item.description}</strong>
              <small>
                {new Date(item.timestamp * 1000).toLocaleString()}
              </small>
            </div>

            <div className="activity-amount">
              <strong>
                {item.amount} {tokenSymbol}
              </strong>

              <a
                href={`${QDAY_TESTNET.explorerUrl}/tx/${item.transactionHash}`}
                target="_blank"
                rel="noreferrer"
              >
                Transaction <ExternalLink size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>
    )}

    {lastUpdated && (
      <p className="last-updated">
        Last updated: {lastUpdated.toLocaleTimeString()}
      </p>
    )}
  </section>
);



  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">P</div>
          <div>
            <h2>PaySure</h2>
            <span>Decentralized Payments</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

       
          <nav className="navigation">
  <button
    className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
    onClick={() => setActivePage("dashboard")}
  >
    <Activity size={19} />
    Dashboard
  </button>

  <button
    className={`nav-item ${activePage === "invoices" ? "active" : ""}`}
    onClick={() => setActivePage("invoices")}
  >
    <FileText size={19} />
    Invoices
  </button>

  <button
    className={`nav-item ${activePage === "payments" ? "active" : ""}`}
    onClick={() => setActivePage("payments")}
  >
    <CreditCard size={19} />
    Payments
  </button>

  <button
    className={`nav-item ${activePage === "activity" ? "active" : ""}`}
    onClick={() => setActivePage("activity")}
  >
    <CircleDollarSign size={19} />
    Activity
  </button>
</nav>
         

        <div className="sidebar-bottom">
          <div className="network-indicator">
            <span className="online-dot" />
            <div>
              <strong>QDay Testnet</strong>
              <small>Chain ID: 44005</small>
            </div>
          </div>

          <a
            className="explorer-link"
            href={QDAY_TESTNET.explorerUrl}
            target="_blank"
            rel="noreferrer"
          >
            QDay Explorer <ExternalLink size={14} />
          </a>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <span className="eyebrow">PAYMENT WORKSPACE</span>
           <h1>{pageTitle}</h1>
          </div>

          <div className="topbar-actions">
            <div className="network-badge">
              <span className="online-dot" />
              QDay Aevum
            </div>

            {walletAddress ? (
              <button
                className="wallet-button connected"
                onClick={disconnectWallet}
              >
                <Wallet size={17} />
                {shortAddress(walletAddress)}
              </button>
            ) : (
              <button
                className="wallet-button"
                onClick={connectWallet}
                disabled={loading}
              >
                <Wallet size={17} />
                {loading ? "Connecting..." : "Connect Wallet"}
              </button>
            )}
          </div>
        </header>

        {error && (
          <div className="alert error-alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert success-alert">
            <CheckCircle2 size={18} />
            <span>{success}</span>
          </div>
        )}

        {!isCorrectNetwork && walletAddress && (
          <div className="alert error-alert">
            <AlertCircle size={18} />
            <span>
              Your wallet is not connected to QDay Testnet. Please switch
              networks.
            </span>
            <button onClick={connectWallet}>Switch Network</button>
          </div>
        )}
{activePage === "dashboard" && (
  <>
        <section className="welcome-section">
          <div>
            <span className="eyebrow">OVERVIEW</span>
            <h2>Welcome to PaySure</h2>
            <p>
              Manage invoices, settle payments, and verify transactions
              directly on QDay.
            </p>
          </div>

          <div className="secure-badge">
            <ShieldCheck size={18} />
            On-chain settlement
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card balance-card">
            <div className="stat-heading">
              <span>Payment Token Balance</span>
              <div className="stat-icon purple">
                <CircleDollarSign size={20} />
              </div>
            </div>

            <h3>
              {walletAddress && isCorrectNetwork ? tokenBalance : "—"}
              <span> {tokenSymbol}</span>
            </h3>

            <p>
              {walletAddress
                ? "Available tUSD8 in connected wallet"
                : "Connect your wallet to view your balance"}
            </p>
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Native Gas Balance</span>
              <div className="stat-icon blue">
                <Wallet size={20} />
              </div>
            </div>

            <h3>
              {walletAddress && isCorrectNetwork ? nativeBalance : "—"}
              <span> tQDAY</span>
            </h3>

            <p>Used to pay QDay network transaction fees</p>
          </article>

          <article className="stat-card">
            <div className="stat-heading">
              <span>Network</span>
              <div className="stat-icon green">
                <Activity size={20} />
              </div>
            </div>

            <h3 className="network-value">
             {walletAddress && isCorrectNetwork
  ? "Connected"
  : "Not connected"}
            </h3>

            <p>QDay Aevum · Chain ID 44005</p>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel wallet-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">WALLET</span>
                <h3>Wallet Information</h3>
              </div>

              <button
                className="icon-button"
                onClick={refreshBalances}
                disabled={!walletAddress || loading}
                title="Refresh balances"
              >
                <RefreshCw size={17} className={loading ? "spin" : ""} />
              </button>
            </div>

            {walletAddress ? (
              <>
                <div className="wallet-address">
                  <div>
                    <small>Connected address</small>
                    <strong>{shortAddress(walletAddress)}</strong>
                  </div>

                  <button
                    className="icon-button"
                    onClick={copyAddress}
                    title="Copy wallet address"
                  >
                    {copied ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      <Copy size={17} />
                    )}
                  </button>
                </div>

                <div className="wallet-detail">
                  <span>Connection status</span>
                  <strong className="status-connected">
                    <span className="online-dot" />
                    Connected
                  </strong>
                </div>

                <div className="wallet-actions">
  <button
    className="primary-button"
    onClick={switchWalletAccount}
  >
    <Wallet size={16} />
    Switch Account
  </button>

  <button
    className="icon-button"
    onClick={disconnectWallet}
    title="Disconnect wallet"
  >
    Disconnect
  </button>
</div>

                <div className="wallet-detail">
                  <span>Network</span>
                  <strong>
                    {isCorrectNetwork ? "QDay Aevum" : "Wrong network"}
                  </strong>
                </div>

                <a
                  className="full-explorer-link"
                  href={`${QDAY_TESTNET.explorerUrl}/address/${walletAddress}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View wallet on explorer
                  <ArrowUpRight size={16} />
                </a>
              </>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  <Wallet size={25} />
                </div>
                <h4>No wallet connected</h4>
                <p>Connect MetaMask to access your PaySure workspace.</p>
                <button
                  className="primary-button"
                  onClick={connectWallet}
                  disabled={loading}
                >
                  Connect MetaMask
                </button>
              </div>
            )}
          </article>

          <article className="panel contract-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">SMART CONTRACTS</span>
                <h3>Deployed Infrastructure</h3>
              </div>
              <ShieldCheck className="contract-shield" size={23} />
            </div>

            <div className="contract-row">
              <div>
                <strong>Payee Registry</strong>
                <small>
                  {shortAddress(QDAY_TESTNET.contracts.payeeRegistry)}
                </small>
              </div>
              <a
                href={`${QDAY_TESTNET.explorerUrl}/address/${QDAY_TESTNET.contracts.payeeRegistry}`}
                target="_blank"
                rel="noreferrer"
                aria-label="View Payee Registry"
              >
                <ExternalLink size={16} />
              </a>
            </div>

            <div className="contract-row">
              <div>
                <strong>Invoice Registry</strong>
                <small>
                  {shortAddress(QDAY_TESTNET.contracts.invoiceRegistry)}
                </small>
              </div>
              <a
                href={`${QDAY_TESTNET.explorerUrl}/address/${QDAY_TESTNET.contracts.invoiceRegistry}`}
                target="_blank"
                rel="noreferrer"
                aria-label="View Invoice Registry"
              >
                <ExternalLink size={16} />
              </a>
            </div>

            <div className="contract-row">
              <div>
                <strong>Payment Settlement</strong>
                <small>
                  {shortAddress(QDAY_TESTNET.contracts.paymentSettlement)}
                </small>
              </div>
              <a
                href={`${QDAY_TESTNET.explorerUrl}/address/${QDAY_TESTNET.contracts.paymentSettlement}`}
                target="_blank"
                rel="noreferrer"
                aria-label="View Payment Settlement"
              >
                <ExternalLink size={16} />
              </a>
            </div>

            <div className="contract-row">
              <div>
                <strong>Payment Token · tUSD8</strong>
                <small>
                  {shortAddress(QDAY_TESTNET.contracts.paymentToken)}
                </small>
              </div>
              <a
                href={`${QDAY_TESTNET.explorerUrl}/address/${QDAY_TESTNET.contracts.paymentToken}`}
                target="_blank"
                rel="noreferrer"
                aria-label="View tUSD8 token"
              >
                <ExternalLink size={16} />
              </a>
            </div>
                   </article>
        </section>
      </>
)}
        {activePage === "invoices" && renderInvoices()}

{activePage === "payments" && renderPayments()}

{activePage === "activity" && renderActivity()}

        <footer className="footer">
          <span>PaySure · Decentralized Invoice Payments</span>
          <span>Powered by QDay Aevum Testnet</span>
        </footer>
      </main>
    </div>
  );
}

export default App;