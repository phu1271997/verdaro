// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

interface IUSDC {
    function transfer(address to, uint256 amount) external returns (bool);
}

contract VerdaroRegistry {
    enum Status {
        Pending,
        Approved,
        Rejected
    }

    struct Submission {
        address farmer;
        address verifier;
        bytes32 evidenceHash;
        uint64 submittedAt;
        uint16 confidenceBps;
        uint8 crop;
        uint8 region;
        Status status;
        uint256 payout;
    }

    error Unauthorized();
    error InvalidInput();
    error RegistryPaused();
    error AlreadySubmitted();
    error SubmissionClosed();
    error TransferFailed();

    uint256 public constant VERSION = 2;
    uint8 private constant CROP_COUNT = 6;
    uint8 private constant REGION_COUNT = 12;

    IUSDC public immutable usdc;
    uint256 public immutable maxPayout;
    address public owner;
    address public pendingOwner;
    bool public paused;
    uint256 public nextSubmissionId;
    mapping(address => bool) public verifiers;
    mapping(address => mapping(bytes32 => bool)) private submittedEvidence;
    mapping(uint256 => Submission) public submissions;

    event FarmSubmitted(uint256 indexed id, address indexed farmer, bytes32 evidenceHash, uint8 crop, uint8 region);
    event FarmVerified(
        uint256 indexed id, address indexed verifier, Status status, uint16 confidenceBps, uint256 payout
    );
    event USDCPayoutSettled(uint256 indexed id, address indexed farmer, uint256 amount);
    event VerifierUpdated(address indexed verifier, bool allowed);
    event PauseUpdated(bool paused);
    event OwnershipProposed(address indexed nominee);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event PoolWithdrawn(address indexed owner, uint256 amount);

    constructor(address usdcAddress, address admin, address initialVerifier, uint256 payoutCap) {
        if (usdcAddress.code.length == 0 || admin == address(0) || initialVerifier == address(0) || payoutCap == 0) {
            revert InvalidInput();
        }
        usdc = IUSDC(usdcAddress);
        maxPayout = payoutCap;
        owner = admin;
        verifiers[initialVerifier] = true;
        paused = true;
        emit OwnershipTransferred(address(0), admin);
        emit VerifierUpdated(initialVerifier, true);
        emit PauseUpdated(true);
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    modifier whenActive() {
        if (paused) revert RegistryPaused();
        _;
    }

    // Arc exposes the same USDC balance through native value and its ERC-20 interface.
    receive() external payable {}

    function setVerifier(address verifier, bool allowed) external onlyOwner {
        if (verifier == address(0)) revert InvalidInput();
        verifiers[verifier] = allowed;
        emit VerifierUpdated(verifier, allowed);
    }

    function setPaused(bool value) external onlyOwner {
        paused = value;
        emit PauseUpdated(value);
    }

    function proposeOwner(address nominee) external onlyOwner {
        pendingOwner = nominee;
        emit OwnershipProposed(nominee);
    }

    function acceptOwnership() external {
        if (msg.sender != pendingOwner) revert Unauthorized();
        emit OwnershipTransferred(owner, msg.sender);
        owner = msg.sender;
        delete pendingOwner;
    }

    function withdrawPool(uint256 amount) external onlyOwner {
        if (!paused || amount == 0) revert InvalidInput();
        if (!usdc.transfer(owner, amount)) revert TransferFailed();
        emit PoolWithdrawn(owner, amount);
    }

    function recentSubmissions(uint256 before, uint256 limit) external view returns (Submission[] memory page) {
        if (before > nextSubmissionId || limit > 20) revert InvalidInput();
        if (limit > before) limit = before;
        page = new Submission[](limit);
        for (uint256 offset; offset < limit; ++offset) {
            page[offset] = submissions[before - offset - 1];
        }
    }

    function submitEvidence(uint8 crop, uint8 region, bytes32 evidenceHash) external whenActive returns (uint256 id) {
        if (crop == 0 || crop > CROP_COUNT || region == 0 || region > REGION_COUNT || evidenceHash == bytes32(0)) {
            revert InvalidInput();
        }
        if (submittedEvidence[msg.sender][evidenceHash]) revert AlreadySubmitted();
        submittedEvidence[msg.sender][evidenceHash] = true;

        id = nextSubmissionId++;
        Submission storage sub = submissions[id];
        sub.farmer = msg.sender;
        sub.evidenceHash = evidenceHash;
        sub.submittedAt = uint64(block.timestamp);
        sub.crop = crop;
        sub.region = region;
        emit FarmSubmitted(id, msg.sender, evidenceHash, crop, region);
    }

    function verifySubmission(uint256 id, bool approve, uint16 confidenceBps, uint256 payout) external whenActive {
        if (!verifiers[msg.sender]) revert Unauthorized();
        if (id >= nextSubmissionId || confidenceBps > 10_000) revert InvalidInput();
        if (approve ? (payout == 0 || payout > maxPayout) : payout != 0) revert InvalidInput();

        Submission storage sub = submissions[id];
        if (sub.farmer == msg.sender) revert Unauthorized();
        if (sub.status != Status.Pending) revert SubmissionClosed();
        sub.status = approve ? Status.Approved : Status.Rejected;
        sub.verifier = msg.sender;
        sub.confidenceBps = confidenceBps;
        sub.payout = payout;
        emit FarmVerified(id, msg.sender, sub.status, confidenceBps, payout);

        if (approve) {
            if (!usdc.transfer(sub.farmer, payout)) revert TransferFailed();
            emit USDCPayoutSettled(id, sub.farmer, payout);
        }
    }
}
