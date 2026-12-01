// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {IPayeeRegistry} from "./interfaces/IPayeeRegistry.sol";

/// @title PayeeRegistry
/// @notice Lets a merchant bind a business identifier to a receiving wallet.
/// @dev Only hashes/identifiers should be stored here; do not put personal data on-chain.
contract PayeeRegistry is IPayeeRegistry {
    struct Payee {
        address wallet;
        bytes32 displayNameHash;
        bool registered;
    }

    mapping(bytes32 businessId => Payee) private _payees;

    error InvalidBusinessId();
    error InvalidWallet();
    error AlreadyRegistered();
    error NotPayee();
    error NotRegistered();

    event PayeeRegistered(
        bytes32 indexed businessId,
        address indexed wallet,
        bytes32 displayNameHash
    );

    event PayeeWalletUpdated(
        bytes32 indexed businessId,
        address indexed oldWallet,
        address indexed newWallet
    );

    function registerPayee(
        bytes32 businessId,
        bytes32 displayNameHash
    ) external {
        if (businessId == bytes32(0)) revert InvalidBusinessId();
        if (msg.sender == address(0)) revert InvalidWallet();
        if (_payees[businessId].registered) revert AlreadyRegistered();

        _payees[businessId] = Payee({
            wallet: msg.sender,
            displayNameHash: displayNameHash,
            registered: true
        });

        emit PayeeRegistered(
            businessId,
            msg.sender,
            displayNameHash
        );
    }

    /// @notice The currently registered payee can rotate its receiving wallet.
    /// Existing invoices retain the payee address captured when they were created.
    function updatePayeeWallet(
        bytes32 businessId,
        address newWallet
    ) external {
        Payee storage payee = _payees[businessId];

        if (!payee.registered) revert NotRegistered();
        if (msg.sender != payee.wallet) revert NotPayee();
        if (newWallet == address(0)) revert InvalidWallet();

        address oldWallet = payee.wallet;
        payee.wallet = newWallet;

        emit PayeeWalletUpdated(
            businessId,
            oldWallet,
            newWallet
        );
    }

    function payeeOf(
        bytes32 businessId
    ) external view returns (address) {
        return _payees[businessId].wallet;
    }

    function getPayee(
        bytes32 businessId
    ) external view returns (Payee memory) {
        return _payees[businessId];
    }
}