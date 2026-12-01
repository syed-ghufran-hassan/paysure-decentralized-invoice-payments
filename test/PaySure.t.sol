// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IInvoiceRegistry} from "../src/interfaces/IInvoiceRegistry.sol";

import {PayeeRegistry} from "../src/PayeeRegistry.sol";
import {InvoiceRegistry} from "../src/InvoiceRegistry.sol";
import {PaymentSettlement} from "../src/PaymentSettlement.sol";

/// @notice Mock tUSD8 token used only for local testing.
contract MockTUSD8 is ERC20 {
    constructor() ERC20("Test USD8", "tUSD8") {}

    function decimals() public pure override returns (uint8) {
        return 6;
    }

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}

contract PaySureTest is Test {
    PayeeRegistry payees;
    InvoiceRegistry invoices;
    PaymentSettlement settlement;
    MockTUSD8 token;

    address merchant = makeAddr("merchant");
    address customer = makeAddr("customer");
    address stranger = makeAddr("stranger");

    bytes32 businessId = keccak256("ACME-001");
    bytes32 memoHash = keccak256("Website development invoice");

    uint256 constant INVOICE_AMOUNT = 125 * 1e6;

    /// @notice Deploy the entire system before each test.
    function setUp() public {
        token = new MockTUSD8();

        payees = new PayeeRegistry();

        invoices = new InvoiceRegistry(address(payees));

        settlement = new PaymentSettlement(
            address(token),
            address(invoices)
        );

        invoices.setSettlementContract(address(settlement));

        // Register merchant.
        vm.prank(merchant);
        payees.registerPayee(
            businessId,
            keccak256("Acme Studio")
        );

        // Give customer 1,000 tUSD8.
        token.mint(customer, 1_000 * 1e6);
    }

    /// @notice Helper function to create an invoice as the merchant.
    function _createInvoice() internal returns (uint256 id) {
        vm.prank(merchant);

        id = invoices.createInvoice(
            businessId,
            INVOICE_AMOUNT,
            0,
            memoHash
        );
    }

    // -------------------------------------------------------
    // MERCHANT REGISTRATION AND INVOICE CREATION
    // -------------------------------------------------------

    function testMerchantCanCreateInvoice() public {
        uint256 id = _createInvoice();

        InvoiceRegistry.Invoice memory invoice =
            invoices.getInvoice(id);

        assertEq(id, 1);
        assertEq(invoice.payee, merchant);
        assertEq(invoice.amount, INVOICE_AMOUNT);

        assertEq(
            uint256(invoice.status),
            uint256(IInvoiceRegistry.Status.Pending)
        );

        assertEq(invoice.payer, address(0));
    }

    function testUnregisteredWalletCannotCreateInvoice() public {
        vm.prank(stranger);

        vm.expectRevert(
            InvoiceRegistry.NotRegisteredPayee.selector
        );

        invoices.createInvoice(
            businessId,
            INVOICE_AMOUNT,
            0,
            memoHash
        );
    }

    function testCannotCreateZeroValueInvoice() public {
        vm.prank(merchant);

        vm.expectRevert(
            InvoiceRegistry.ZeroAmount.selector
        );

        invoices.createInvoice(
            businessId,
            0,
            0,
            memoHash
        );
    }

    function testCannotRegisterSameBusinessTwice() public {
        vm.prank(stranger);

        vm.expectRevert(
            PayeeRegistry.AlreadyRegistered.selector
        );

        payees.registerPayee(
            businessId,
            keccak256("Fake Acme")
        );
    }

    // -------------------------------------------------------
    // CUSTOMER PAYMENT FLOW
    // -------------------------------------------------------

    function testCustomerCanSettleInvoice() public {
        uint256 id = _createInvoice();

        vm.startPrank(customer);

        // Customer approves settlement contract.
        token.approve(
            address(settlement),
            INVOICE_AMOUNT
        );

        // Customer pays invoice.
        settlement.payInvoice(id);

        vm.stopPrank();

        InvoiceRegistry.Invoice memory invoice =
            invoices.getInvoice(id);

        assertEq(
            uint256(invoice.status),
            uint256(IInvoiceRegistry.Status.Paid)
        );

        assertEq(invoice.payer, customer);

        // Merchant receives 125 tUSD8.
        assertEq(
            token.balanceOf(merchant),
            INVOICE_AMOUNT
        );

        // Customer has 875 tUSD8 remaining.
        assertEq(
            token.balanceOf(customer),
            875 * 1e6
        );
    }

    function testCannotPayInvoiceTwice() public {
        uint256 id = _createInvoice();

        vm.startPrank(customer);

        token.approve(
            address(settlement),
            type(uint256).max
        );

        settlement.payInvoice(id);

        vm.expectRevert(
            InvoiceRegistry.InvoiceNotPending.selector
        );

        settlement.payInvoice(id);

        vm.stopPrank();
    }

    function test_RevertWhen_TokenTransferFails_RollsBackInvoiceStatus()
        public
    {
        uint256 id = _createInvoice();

        // Customer has not approved the settlement contract.
        vm.prank(customer);

        vm.expectRevert();

        settlement.payInvoice(id);

        // Invoice must remain pending.
        InvoiceRegistry.Invoice memory invoice =
            invoices.getInvoice(id);

        assertEq(
            uint256(invoice.status),
            uint256(IInvoiceRegistry.Status.Pending)
        );

        assertEq(invoice.payer, address(0));
    }

    function testPayeeCannotPayOwnInvoice() public {
        uint256 id = _createInvoice();

        vm.prank(merchant);

        vm.expectRevert(
            PaymentSettlement.PayeeCannotPayOwnInvoice.selector
        );

        settlement.payInvoice(id);
    }

    function testUnknownInvoiceCannotBePaid() public {
        vm.prank(customer);

        vm.expectRevert(
            InvoiceRegistry.InvoiceNotFound.selector
        );

        settlement.payInvoice(999);
    }

    // -------------------------------------------------------
    // PAYEE WALLET ROTATION
    // -------------------------------------------------------

    function testExistingInvoiceKeepsOriginalPayeeAfterWalletRotation()
        public
    {
        uint256 id = _createInvoice();

        address newWallet = makeAddr("newMerchantWallet");

        // Merchant changes its receiving wallet.
        vm.prank(merchant);

        payees.updatePayeeWallet(
            businessId,
            newWallet
        );

        // Customer pays the previously created invoice.
        vm.startPrank(customer);

        token.approve(
            address(settlement),
            INVOICE_AMOUNT
        );

        settlement.payInvoice(id);

        vm.stopPrank();

        // Existing invoice still pays the original wallet.
        assertEq(
            token.balanceOf(merchant),
            INVOICE_AMOUNT
        );

        assertEq(
            token.balanceOf(newWallet),
            0
        );
    }

    // -------------------------------------------------------
    // ACCESS CONTROL
    // -------------------------------------------------------

    function testOnlySettlementCanMarkInvoicePaid() public {
        uint256 id = _createInvoice();

        vm.prank(stranger);

        vm.expectRevert(
            InvoiceRegistry.NotSettlementContract.selector
        );

        invoices.markPaid(id, customer);
    }

    function testSettlementAddressCanOnlyBeConfiguredOnce()
        public
    {
        vm.expectRevert(
            InvoiceRegistry.SettlementAlreadySet.selector
        );

        invoices.setSettlementContract(
            address(settlement)
        );
    }
}