// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IPayeeRegistry {
    function payeeOf(
        bytes32 businessId
    ) external view returns (address);
}