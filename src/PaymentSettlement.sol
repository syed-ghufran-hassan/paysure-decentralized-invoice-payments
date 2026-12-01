// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IInvoiceRegistry} from "./interfaces/IInvoiceRegistry.sol";

/// @title PaymentSettlement
/// @notice Settles a pending invoice by transferring tUSD8 directly from payer to payee.
contract PaymentSettlement is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable paymentToken;
    IInvoiceRegistry public immutable invoiceRegistry;

    error ZeroAddress();
    error InvoiceNotPending();
    error PayeeCannotPayOwnInvoice();

    event PaymentSettled(
        uint256 indexed invoiceId,
        address indexed payer,
        address indexed payee,
        address token,
        uint256 amount
    );

    constructor(
        address tokenAddress,
        address invoiceRegistryAddress
    ) {
        if (
            tokenAddress == address(0) ||
            invoiceRegistryAddress == address(0)
        ) {
            revert ZeroAddress();
        }

        paymentToken = IERC20(tokenAddress);
        invoiceRegistry = IInvoiceRegistry(invoiceRegistryAddress);
    }

    /// @notice Caller must first approve this contract to spend the invoice amount.
    function payInvoice(uint256 invoiceId) external nonReentrant {
        IInvoiceRegistry.Invoice memory invoice =
            invoiceRegistry.getInvoice(invoiceId);

        if (
            invoice.status != IInvoiceRegistry.Status.Pending
        ) {
            revert InvoiceNotPending();
        }

        if (msg.sender == invoice.payee) {
            revert PayeeCannotPayOwnInvoice();
        }

        // Effects before token interaction.
        // If the token transfer fails, this state change also reverts.
        invoiceRegistry.markPaid(invoiceId, msg.sender);

        paymentToken.safeTransferFrom(
            msg.sender,
            invoice.payee,
            invoice.amount
        );

        emit PaymentSettled(
            invoiceId,
            msg.sender,
            invoice.payee,
            address(paymentToken),
            invoice.amount
        );
    }
}