// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface IPremiumToken {
    function balanceOf(address account) external view returns (uint256);
    function transfer(address recipient, uint256 amount) external returns (bool);
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
}

contract VerdaroLotEscrow {
    uint16 public constant MAX_FEE_BPS = 500;
    uint64 public constant REVIEW_PERIOD = 7 days;

    enum Status { None, Funded, Accepted, Delivered, Settled, Refunded }

    struct Order {
        address buyer;
        address cooperative;
        uint64 quantityKg;
        uint128 premiumPerKg;
        uint64 deliveryStart;
        uint64 deliveryEnd;
        uint64 deliveredKg;
        uint64 approvedKg;
        uint8 grade;
        Status status;
        bytes32 passportHash;
    }

    error InvalidInput();
    error Unauthorized();
    error InvalidStatus();
    error InvalidTime();
    error TokenTransferFailed();
    error ReentrantCall();

    event OrderFunded(uint256 indexed orderId, address indexed buyer, address indexed cooperative, uint64 quantityKg, uint128 premiumPerKg, uint64 deliveryStart, uint64 deliveryEnd, uint8 grade);
    event OrderAccepted(uint256 indexed orderId);
    event DeliveryRecorded(uint256 indexed orderId, bytes32 indexed passportHash, uint64 deliveredKg);
    event PremiumSettled(uint256 indexed orderId, uint64 approvedKg, uint256 cooperativePayment, uint256 platformFee, uint256 buyerRefund);
    event OrderRefunded(uint256 indexed orderId, uint256 amount);

    IPremiumToken public immutable usdc;
    address public immutable feeRecipient;
    uint16 public immutable feeBps;
    uint256 public nextOrderId = 1;

    mapping(uint256 => Order) private records;
    bool private entered;

    constructor(address usdcAddress, address platform, uint16 platformFeeBps) {
        if (usdcAddress.code.length == 0 || platform == address(0) || platform == address(this) || platformFeeBps > MAX_FEE_BPS) {
            revert InvalidInput();
        }
        usdc = IPremiumToken(usdcAddress);
        feeRecipient = platform;
        feeBps = platformFeeBps;
    }

    modifier nonReentrant() {
        if (entered) revert ReentrantCall();
        entered = true;
        _;
        entered = false;
    }

    function getOrder(uint256 orderId) external view returns (Order memory) {
        return records[orderId];
    }

    function createOrder(address cooperative, uint64 quantityKg, uint8 grade, uint64 deliveryStart, uint64 deliveryEnd, uint128 premiumPerKg)
        external nonReentrant returns (uint256 orderId)
    {
        if (
            cooperative == address(0) || cooperative == msg.sender || cooperative == address(this)
            || quantityKg == 0 || premiumPerKg == 0 || grade == 0 || grade > 3
        ) revert InvalidInput();
        if (deliveryStart > deliveryEnd || deliveryEnd <= block.timestamp) revert InvalidTime();

        orderId = nextOrderId++;
        records[orderId] = Order({
            buyer: msg.sender, cooperative: cooperative, quantityKg: quantityKg, premiumPerKg: premiumPerKg,
            deliveryStart: deliveryStart, deliveryEnd: deliveryEnd, deliveredKg: 0, approvedKg: 0,
            grade: grade, status: Status.Funded, passportHash: bytes32(0)
        });
        uint256 amount = uint256(quantityKg) * premiumPerKg;
        uint256 balanceBefore = usdc.balanceOf(address(this));
        if (!usdc.transferFrom(msg.sender, address(this), amount) || usdc.balanceOf(address(this)) != balanceBefore + amount) {
            revert TokenTransferFailed();
        }
        emit OrderFunded(orderId, msg.sender, cooperative, quantityKg, premiumPerKg, deliveryStart, deliveryEnd, grade);
    }

    function acceptOrder(uint256 orderId) external {
        Order storage order = records[orderId];
        if (msg.sender != order.cooperative) revert Unauthorized();
        if (order.status != Status.Funded) revert InvalidStatus();
        if (block.timestamp > order.deliveryEnd) revert InvalidTime();
        order.status = Status.Accepted;
        emit OrderAccepted(orderId);
    }

    function recordDelivery(uint256 orderId, uint64 deliveredKg, bytes32 passportHash) external {
        Order storage order = records[orderId];
        if (msg.sender != order.cooperative) revert Unauthorized();
        if (order.status != Status.Accepted) revert InvalidStatus();
        if (block.timestamp < order.deliveryStart || block.timestamp > order.deliveryEnd) revert InvalidTime();
        if (deliveredKg == 0 || deliveredKg > order.quantityKg || passportHash == bytes32(0)) revert InvalidInput();
        order.deliveredKg = deliveredKg;
        order.passportHash = passportHash;
        order.status = Status.Delivered;
        emit DeliveryRecorded(orderId, passportHash, deliveredKg);
    }

    function confirmDelivery(uint256 orderId, uint64 approvedKg) external nonReentrant {
        Order storage order = records[orderId];
        if (msg.sender != order.buyer) revert Unauthorized();
        if (order.status != Status.Delivered) revert InvalidStatus();
        if (block.timestamp > uint256(order.deliveryEnd) + REVIEW_PERIOD) revert InvalidTime();
        if (approvedKg == 0 || approvedKg > order.deliveredKg) revert InvalidInput();

        order.status = Status.Settled;
        order.approvedKg = approvedKg;
        uint256 grossPremium = uint256(approvedKg) * order.premiumPerKg;
        uint256 fee = grossPremium * feeBps / 10_000;
        uint256 refund = uint256(order.quantityKg - approvedKg) * order.premiumPerKg;
        pay(order.cooperative, grossPremium - fee);
        pay(feeRecipient, fee);
        pay(order.buyer, refund);
        emit PremiumSettled(orderId, approvedKg, grossPremium - fee, fee, refund);
    }

    function refundOrder(uint256 orderId) external nonReentrant {
        Order storage order = records[orderId];
        if (order.status != Status.Funded && order.status != Status.Accepted && order.status != Status.Delivered) {
            revert InvalidStatus();
        }
        if (msg.sender != order.buyer && msg.sender != order.cooperative) revert Unauthorized();
        uint256 expiry = order.deliveryEnd;
        if (order.status == Status.Delivered) expiry += REVIEW_PERIOD;
        bool buyerCancellation = msg.sender == order.buyer && (order.status == Status.Funded || order.status == Status.Delivered);
        if (!buyerCancellation && block.timestamp <= expiry) revert InvalidTime();

        order.status = Status.Refunded;
        uint256 amount = uint256(order.quantityKg) * order.premiumPerKg;
        pay(order.buyer, amount);
        emit OrderRefunded(orderId, amount);
    }

    function pay(address recipient, uint256 amount) private {
        if (amount != 0 && !usdc.transfer(recipient, amount)) revert TokenTransferFailed();
    }
}
