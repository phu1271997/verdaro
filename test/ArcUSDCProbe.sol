// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {VerdaroRegistry} from "../contracts/VerdaroRegistry.sol";

interface ArcUSDC {
    function decimals() external view returns (uint8);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
}

contract ProbeFarmer {
    function submit(VerdaroRegistry registry) external returns (uint256) {
        return registry.submitEvidence(1, 1, keccak256("Verdaro settlement simulation"));
    }
}

// Run this creation bytecode with eth_call on Arc. No transaction is broadcast.
contract ArcUSDCProbe {
    constructor() payable {
        require(block.chainid == 5042 && msg.value == 12 ether, "Use Arc and 12 simulated USDC");
        ArcUSDC token = ArcUSDC(0x3600000000000000000000000000000000000000);
        require(token.decimals() == 6, "USDC decimals");
        VerdaroRegistry registry = new VerdaroRegistry(address(token), address(this), address(this), 12e6);
        registry.setPaused(false);
        require(token.transfer(address(registry), 12e6), "Pool transfer");
        require(token.balanceOf(address(registry)) == 12e6, "Pool balance");

        ProbeFarmer farmer = new ProbeFarmer();
        uint256 beforeBalance = address(farmer).balance;
        uint256 id = farmer.submit(registry);
        registry.verifySubmission(id, true, 8500, 12e6);
        require(address(farmer).balance == beforeBalance + 12 ether, "Farmer balance");
        require(token.balanceOf(address(registry)) == 0, "Pool unswept");
        require(registry.recentSubmissions(1, 1)[0].status == VerdaroRegistry.Status.Approved, "Decision");
    }
}
