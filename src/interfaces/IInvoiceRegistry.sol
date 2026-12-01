// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IInvoiceRegistry {
    enum Status {
        None,
        Pending,
        Paid
    }

    struct Invoice {
        uint256 id;
        bytes32 businessId;
        address payee;
        uint256 amount;
        uint64 dueAt;
        bytes32 memoHash;
        uint64 createdAt;
        Status status;
        address payer;
        uint64 paidAt;
    }

    function getInvoice(
        uint256 invoiceId
    ) external view returns (Invoice memory);

    function markPaid(
        uint256 invoiceId,
        address payer
    ) external;
}