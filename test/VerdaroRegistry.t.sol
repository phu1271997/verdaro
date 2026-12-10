// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {VerdaroRegistry} from "../contracts/VerdaroRegistry.sol";

interface Vm {
    function prank(address caller) external;
    function expectRevert(bytes4 selector) external;
}

contract MockUSDC {
    mapping(address => uint256) public balanceOf;

    function mint(address account, uint256 amount) external {
        balanceOf[account] += amount;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        if (balanceOf[msg.sender] < amount) return false;
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract VerdaroRegistryTest {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address private constant FARMER = address(0xF1);
    address private constant VERIFIER = address(0xB1);
    uint256 private constant CAP = 30e6;

    VerdaroRegistry private registry;
    MockUSDC private token;

    function setUp() public {
        token = new MockUSDC();
        registry = new VerdaroRegistry(address(token), address(this), VERIFIER, CAP);
    }

    function submit() private returns (uint256) {
        vm.prank(FARMER);
        return registry.submitEvidence(1, 1, bytes32(uint256(1)));
    }

    function testStartsPausedAndOnlyAdminCanUnpause() public {
        require(registry.paused());
        vm.expectRevert(VerdaroRegistry.RegistryPaused.selector);
        submit();
        vm.expectRevert(VerdaroRegistry.Unauthorized.selector);
        vm.prank(FARMER);
        registry.setPaused(false);
        registry.setPaused(false);
        require(submit() == 0);
    }

    function testOnlyIndependentAuthorizedVerifierCanSettle() public {
        registry.setPaused(false);
        uint256 id = submit();
        vm.expectRevert(VerdaroRegistry.Unauthorized.selector);
        registry.verifySubmission(id, false, 8000, 0);

        registry.setVerifier(FARMER, true);
        vm.expectRevert(VerdaroRegistry.Unauthorized.selector);
        vm.prank(FARMER);
        registry.verifySubmission(id, false, 8000, 0);

        token.mint(address(registry), CAP);
        vm.prank(VERIFIER);
        registry.verifySubmission(id, true, 8500, 24e6);
        require(token.balanceOf(FARMER) == 24e6);
        require(token.balanceOf(address(registry)) == 6e6);
        VerdaroRegistry.Submission[] memory page = registry.recentSubmissions(1, 12);
        require(page.length == 1 && page[0].status == VerdaroRegistry.Status.Approved);
        require(page[0].verifier == VERIFIER && page[0].payout == 24e6);
    }

    function testRejectedStateIsFinalAndDuplicateEvidenceIsRejected() public {
        registry.setPaused(false);
        uint256 id = submit();
        vm.prank(VERIFIER);
        registry.verifySubmission(id, false, 3000, 0);
        vm.expectRevert(VerdaroRegistry.SubmissionClosed.selector);
        vm.prank(VERIFIER);
        registry.verifySubmission(id, false, 3000, 0);
        vm.expectRevert(VerdaroRegistry.AlreadySubmitted.selector);
        submit();
        require(registry.recentSubmissions(1, 1)[0].status == VerdaroRegistry.Status.Rejected);
    }

    function testCapAndFailedTransferPreservePendingStatus() public {
        registry.setPaused(false);
        uint256 id = submit();
        vm.expectRevert(VerdaroRegistry.InvalidInput.selector);
        vm.prank(VERIFIER);
        registry.verifySubmission(id, true, 9000, CAP + 1);
        vm.expectRevert(VerdaroRegistry.TransferFailed.selector);
        vm.prank(VERIFIER);
        registry.verifySubmission(id, true, 9000, CAP);
        require(registry.recentSubmissions(1, 1)[0].status == VerdaroRegistry.Status.Pending);
        require(token.balanceOf(FARMER) == 0);
    }

    function testWithdrawalRequiresPausedRegistryAndGoesToAdmin() public {
        token.mint(address(registry), CAP);
        registry.setPaused(false);
        vm.expectRevert(VerdaroRegistry.InvalidInput.selector);
        registry.withdrawPool(CAP);
        registry.setPaused(true);
        vm.expectRevert(VerdaroRegistry.Unauthorized.selector);
        vm.prank(VERIFIER);
        registry.withdrawPool(CAP);
        registry.withdrawPool(CAP);
        require(token.balanceOf(address(this)) == CAP);
    }
}
