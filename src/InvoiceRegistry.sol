// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {IPayeeRegistry} from "./interfaces/IPayeeRegistry.sol";
import {IInvoiceRegistry} from "./interfaces/IInvoiceRegistry.sol";

/// @title InvoiceRegistry
/// @notice Creates invoice records and permits only the settlement contract to mark them paid.
contract InvoiceRegistry is IInvoiceRegistry {
    IPayeeRegistry public immutable payeeRegistry;

    address public immutable admin;
    address public settlementContract;

    uint256 public nextInvoiceId = 1;

    mapping(uint256 invoiceId => Invoice) private _invoices;

    error ZeroAddress();
    error ZeroAmount();
    error InvalidBusinessId();
    error NotRegisteredPayee();
    error SettlementAlreadySet();
    error NotAdmin();
    error NotSettlementContract();
    error InvoiceNotFound();
    error InvoiceNotPending();

    event SettlementContractConfigured(
        address indexed settlementContract
    );

    event InvoiceCreated(
        uint256 indexed invoiceId,
        bytes32 indexed businessId,
        address indexed payee,
        uint256 amount,
        uint64 dueAt,
        bytes32 memoHash
    );

    event InvoiceMarkedPaid(
        uint256 indexed invoiceId,
        address indexed payer,
        uint64 paidAt
    );

    constructor(address payeeRegistryAddress) {
        if (payeeRegistryAddress == address(0)) {
            revert ZeroAddress();
        }

        payeeRegistry = IPayeeRegistry(payeeRegistryAddress);
        admin = msg.sender;
    }

    /// @dev One-time wiring step after PaymentSettlement is deployed.
    function setSettlementContract(
        address settlementAddress
    ) external {
        if (msg.sender != admin) revert NotAdmin();

        if (settlementContract != address(0)) {
            revert SettlementAlreadySet();
        }

        if (settlementAddress == address(0)) {
            revert ZeroAddress();
        }

        settlementContract = settlementAddress;

        emit SettlementContractConfigured(settlementAddress);
    }

    /// @notice Create an invoice.
    /// Only the wallet currently registered for the business may do so.
    /// @param dueAt Unix timestamp; use 0 for no due date.
    /// @param memoHash Hash of an off-chain memo/description.
    function createInvoice(
        bytes32 businessId,
        uint256 amount,
        uint64 dueAt,
        bytes32 memoHash
    ) external returns (uint256 invoiceId) {
        if (businessId == bytes32(0)) {
            revert InvalidBusinessId();
        }

        if (amount == 0) revert ZeroAmount();

        address registeredPayee = payeeRegistry.payeeOf(businessId);

        if (
            registeredPayee == address(0) ||
            registeredPayee != msg.sender
        ) {
            revert NotRegisteredPayee();
        }

        invoiceId = nextInvoiceId++;

        _invoices[invoiceId] = Invoice({
            id: invoiceId,
            businessId: businessId,
            payee: registeredPayee,
            amount: amount,
            dueAt: dueAt,
            memoHash: memoHash,
            createdAt: uint64(block.timestamp),
            status: Status.Pending,
            payer: address(0),
            paidAt: 0
        });

        emit InvoiceCreated(
            invoiceId,
            businessId,
            registeredPayee,
            amount,
            dueAt,
            memoHash
        );
    }

    /// @notice Called atomically by PaymentSettlement after validating the payment.
    function markPaid(
        uint256 invoiceId,
        address payer
    ) external {
        if (
            msg.sender != settlementContract ||
            settlementContract == address(0)
        ) {
            revert NotSettlementContract();
        }

        if (payer == address(0)) revert ZeroAddress();

        Invoice storage invoice = _invoices[invoiceId];

        if (invoice.status == Status.None) {
            revert InvoiceNotFound();
        }

        if (invoice.status != Status.Pending) {
            revert InvoiceNotPending();
        }

        invoice.status = Status.Paid;
        invoice.payer = payer;
        invoice.paidAt = uint64(block.timestamp);

        emit InvoiceMarkedPaid(
            invoiceId,
            payer,
            invoice.paidAt
        );
    }

    function getInvoice(
        uint256 invoiceId
    ) external view returns (Invoice memory) {
        if (_invoices[invoiceId].status == Status.None) {
            revert InvoiceNotFound();
        }

        return _invoices[invoiceId];
    }
}