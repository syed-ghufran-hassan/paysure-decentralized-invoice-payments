export const QDAY_TESTNET = {
  chainId: 44005,
  chainIdHex: "0xABE5",
  chainName: "QDay Aevum",
  rpcUrl: "https://rpc-test.qday.info",
  explorerUrl: "https://explorer-test.qday.info",

  nativeCurrency: {
    name: "tQDAY",
    symbol: "tQDAY",
    decimals: 18,
  },

  contracts: {
    payeeRegistry: "0x65Ef84efde5132148E218929952B9c061A80A88C",
    invoiceRegistry: "0x2D9cfc8265867Ce4edCa8a7FdAF6a271e4D5b621",
    paymentSettlement: "0xE78A3D21f3c4D1357d7b40689866dBe92D434560",
    paymentToken: "0x456569838f1d43009A91ebA4263147Afd7233483",
  },

  paymentToken: {
    name: "tUSD8",
    symbol: "tUSD8",
    decimals: 6,
  },
};

export const LOCAL_ANVIL = {
  chainId: 31337,
  chainName: "Anvil Local",
  rpcUrl: "http://127.0.0.1:8545",

  contracts: {
    payeeRegistry: "0xe7f1725e7734ce288f8367e1bb143e90bb3f0512",
    invoiceRegistry: "0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0",
    paymentSettlement: "0xcf7ed3acca5a467e9e704c703e8d87f634fb0fc9",
    paymentToken: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  },
};