// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {VerdaroLotEscrow} from "../contracts/VerdaroLotEscrow.sol";

interface EscrowVm {
    function prank(address sender) external;
    function expectRevert(bytes4 selector) external;
    function warp(uint256 timestamp) external;
}

contract EscrowMockUSDC {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    bool public blocked;

    function mint(address to, uint256 amount) external { balanceOf[to] += amount; }
    function blockTransfers() external { blocked = true; }
    function approve(address spender, uint256 amount) external { allowance[msg.sender][spender] = amount; }

    function transfer(address to, uint256 amount) external returns (bool) { return move(msg.sender, to, amount); }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        if (allowance[from][msg.sender] < amount || !move(from, to, amount)) return false;
        allowance[from][msg.sender] -= amount;
        return true;
    }

    function move(address from, address to, uint256 amount) private returns (bool) {
        if (blocked || balanceOf[from] < amount) return false;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract VerdaroLotEscrowTest {
    EscrowVm private constant vm = EscrowVm(address(uint160(uint256(keccak256("hevm cheat code")))));
    address private constant BUYER = address(0xB1);
    address private constant COOPERATIVE = address(0xC1);
    address private constant PLATFORM = address(0xA1);
    address private constant OUTSIDER = address(0x01);
    uint128 private constant RATE = 250_000;
    bytes32 private constant PASSPORT = keccak256("Verdaro test passport");

    VerdaroLotEscrow private escrow;
    EscrowMockUSDC private token;
    uint64 private start;
    uint64 private end;

    function setUp() public {
        token = new EscrowMockUSDC();
        escrow = new VerdaroLotEscrow(address(token), PLATFORM, 250);
        start = uint64(block.timestamp + 1 days);
        end = start + 7 days;
        token.mint(BUYER, 1000e6);
        vm.prank(BUYER);
        token.approve(address(escrow), 1000e6);
    }

    function create(uint64 kg, uint128 rate) private returns (uint256) {
        vm.prank(BUYER);
        return escrow.createOrder(COOPERATIVE, kg, 1, start, end, rate);
    }

    function accept(uint256 id) private {
        vm.prank(COOPERATIVE);
        escrow.acceptOrder(id);
    }

    function deliver(uint256 id, uint64 kg) private {
        vm.warp(start);
        vm.prank(COOPERATIVE);
        escrow.recordDelivery(id, kg, PASSPORT);
    }

    function confirm(uint256 id, uint64 kg) private {
        vm.prank(BUYER);
        escrow.confirmDelivery(id, kg);
    }

    function testFullDeliveryPaysCooperativeAndFee() public {
        uint256 id = create(400, RATE);
        require(token.balanceOf(address(escrow)) == 100e6);
        accept(id);
        deliver(id, 400);
        confirm(id, 400);
        VerdaroLotEscrow.Order memory order = escrow.getOrder(id);
        require(order.status == VerdaroLotEscrow.Status.Settled && order.passportHash == PASSPORT && order.approvedKg == 400);
        require(token.balanceOf(COOPERATIVE) == 97_500_000 && token.balanceOf(PLATFORM) == 2_500_000);
        require(token.balanceOf(address(escrow)) == 0 && token.balanceOf(BUYER) == 900e6);
    }

    function testShortfallAndPartialVerificationRefundBuyer() public {
        uint256 id = create(400, RATE);
        uint256 anotherOrder = create(80, RATE);
        accept(id);
        deliver(id, 360);
        vm.expectRevert(VerdaroLotEscrow.InvalidInput.selector);
        confirm(id, 361);
        confirm(id, 320);
        require(token.balanceOf(COOPERATIVE) == 78e6 && token.balanceOf(PLATFORM) == 2e6);
        require(token.balanceOf(BUYER) == 900e6 && token.balanceOf(address(escrow)) == 20e6);
        require(escrow.getOrder(anotherOrder).status == VerdaroLotEscrow.Status.Funded);
    }

    function testRejectedVerificationRefundsAllWithoutFee() public {
        uint256 id = create(400, RATE);
        accept(id);
        deliver(id, 360);
        vm.prank(BUYER);
        escrow.refundOrder(id);
        require(escrow.getOrder(id).status == VerdaroLotEscrow.Status.Refunded);
        require(token.balanceOf(BUYER) == 1000e6 && token.balanceOf(PLATFORM) == 0);
        vm.expectRevert(VerdaroLotEscrow.InvalidStatus.selector);
        confirm(id, 360);
    }

    function testBuyerCanCancelBeforeAcceptance() public {
        uint256 id = create(400, RATE);
        vm.prank(BUYER);
        escrow.refundOrder(id);
        require(token.balanceOf(BUYER) == 1000e6);
        vm.expectRevert(VerdaroLotEscrow.InvalidStatus.selector);
        accept(id);
    }

    function testExpiryRefundForUndeliveredOrder() public {
        uint256 id = create(400, RATE);
        accept(id);
        vm.warp(end);
        vm.expectRevert(VerdaroLotEscrow.InvalidTime.selector);
        vm.prank(BUYER);
        escrow.refundOrder(id);
        vm.warp(uint256(end) + 1);
        vm.prank(COOPERATIVE);
        escrow.refundOrder(id);
        require(token.balanceOf(BUYER) == 1000e6);
    }

    function testDeliveredOrderHasReviewPeriodAndThenExpires() public {
        uint256 id = create(400, RATE);
        accept(id);
        deliver(id, 360);
        vm.warp(uint256(end) + escrow.REVIEW_PERIOD());
        vm.expectRevert(VerdaroLotEscrow.InvalidTime.selector);
        vm.prank(COOPERATIVE);
        escrow.refundOrder(id);
        vm.warp(uint256(end) + escrow.REVIEW_PERIOD() + 1);
        vm.expectRevert(VerdaroLotEscrow.InvalidTime.selector);
        confirm(id, 360);
        vm.prank(COOPERATIVE);
        escrow.refundOrder(id);
        require(token.balanceOf(BUYER) == 1000e6);
    }

    function testOnlyPartiesCanAdvanceTheirOwnSteps() public {
        uint256 id = create(400, RATE);
        vm.expectRevert(VerdaroLotEscrow.Unauthorized.selector);
        vm.prank(OUTSIDER);
        escrow.acceptOrder(id);
        accept(id);
        vm.warp(start);
        vm.expectRevert(VerdaroLotEscrow.Unauthorized.selector);
        vm.prank(BUYER);
        escrow.recordDelivery(id, 400, PASSPORT);
        deliver(id, 400);
        vm.expectRevert(VerdaroLotEscrow.Unauthorized.selector);
        vm.prank(COOPERATIVE);
        escrow.confirmDelivery(id, 400);
        vm.expectRevert(VerdaroLotEscrow.Unauthorized.selector);
        vm.prank(OUTSIDER);
        escrow.refundOrder(id);
    }

    function testFeeCapAndRounding() public {
        vm.expectRevert(VerdaroLotEscrow.InvalidInput.selector);
        new VerdaroLotEscrow(address(token), PLATFORM, 501);
        uint256 id = create(3, 27);
        accept(id);
        deliver(id, 3);
        confirm(id, 3);
        require(token.balanceOf(PLATFORM) == 2 && token.balanceOf(COOPERATIVE) == 79);
    }

    function testBlockedTransferRollsBackSettlement() public {
        uint256 id = create(400, RATE);
        accept(id);
        deliver(id, 400);
        token.blockTransfers();
        vm.expectRevert(VerdaroLotEscrow.TokenTransferFailed.selector);
        confirm(id, 400);
        require(escrow.getOrder(id).status == VerdaroLotEscrow.Status.Delivered);
        require(token.balanceOf(address(escrow)) == 100e6);
    }
}
