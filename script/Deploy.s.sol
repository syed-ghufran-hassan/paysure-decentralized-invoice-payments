// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console2} from "forge-std/Script.sol";

import {PayeeRegistry} from "../src/PayeeRegistry.sol";
import {InvoiceRegistry} from "../src/InvoiceRegistry.sol";
import {PaymentSettlement} from "../src/PaymentSettlement.sol";

contract DeployPaySure is Script {

    function run() external {

        // Load deployment configuration from .env
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        address tusd8Address = vm.envAddress("TUSD8_ADDRESS");

        console2.log("=================================");
        console2.log("       PaySure Deployment");
        console2.log("=================================");

        address deployer = vm.addr(deployerPrivateKey);

        console2.log("Deployer:", deployer);
        console2.log("tUSD8 Token:", tusd8Address);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy PayeeRegistry
        PayeeRegistry payeeRegistry = new PayeeRegistry();

        console2.log(
            "PayeeRegistry deployed:",
            address(payeeRegistry)
        );

        // 2. Deploy InvoiceRegistry
        InvoiceRegistry invoiceRegistry =
            new InvoiceRegistry(address(payeeRegistry));

        console2.log(
            "InvoiceRegistry deployed:",
            address(invoiceRegistry)
        );

        // 3. Deploy PaymentSettlement
        PaymentSettlement paymentSettlement =
            new PaymentSettlement(
                tusd8Address,
                address(invoiceRegistry)
            );

        console2.log(
            "PaymentSettlement deployed:",
            address(paymentSettlement)
        );

        // 4. Configure InvoiceRegistry
        invoiceRegistry.setSettlementContract(
            address(paymentSettlement)
        );

        console2.log("Settlement contract configured.");

        vm.stopBroadcast();

        console2.log("=================================");
        console2.log("   DEPLOYMENT COMPLETED");
        console2.log("=================================");

        console2.log("PayeeRegistry:", address(payeeRegistry));
        console2.log("InvoiceRegistry:", address(invoiceRegistry));
        console2.log("PaymentSettlement:", address(paymentSettlement));
        console2.log("Payment Token:", tusd8Address);
    }
}