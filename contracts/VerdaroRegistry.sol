
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract VerdaroRegistry {
    IERC20 public immutable usdc;

    struct Submission {
        uint256 id;
        address farmer;
        string crop;
        string location;
        string evidenceHash;
        uint256 timestamp;
        bool verified;
        address verifier;
        uint256 confidence; // e.g. 9420 for 94.20%
        uint256 payoutAmount; // in USDC decimals (e.g. 24 * 10^6)
    }

    mapping(uint256 => Submission) public submissions;
    uint256 public nextSubmissionId;

    event FarmSubmitted(
        uint256 indexed id,
        address indexed farmer,
        string crop,
        string location,
        string evidenceHash
    );

    event FarmVerified(
        uint256 indexed id,
        address indexed verifier,
        bool verified,
        uint256 confidence,
        uint256 payoutAmount
    );

    event USDCPayoutSettled(
        uint256 indexed id,
        address indexed farmer,
        uint256 amount
    );

    constructor() {
        usdc = IERC20(0x3600000000000000000000000000000000000000);
    }

    function submitEvidence(
        string memory crop,
        string memory location,
        string memory evidenceHash
    ) external returns (uint256) {
        uint256 id = nextSubmissionId++;
        submissions[id] = Submission({
            id: id,
            farmer: msg.sender,
            crop: crop,
            location: location,
            evidenceHash: evidenceHash,
            timestamp: block.timestamp,
            verified: false,
            verifier: address(0),
            confidence: 0,
            payoutAmount: 0
        });

        emit FarmSubmitted(id, msg.sender, crop, location, evidenceHash);
        return id;
    }

    function verifySubmission(
        uint256 id,
        bool verified,
        uint256 confidence,
        uint256 payoutAmount
    ) external {
        Submission storage sub = submissions[id];
        require(sub.farmer != address(0), "Submission does not exist");
        require(!sub.verified, "Already verified");

        sub.verified = verified;
        sub.verifier = msg.sender;
        sub.confidence = confidence;
        sub.payoutAmount = payoutAmount;

        emit FarmVerified(id, msg.sender, verified, confidence, payoutAmount);

        if (verified && payoutAmount > 0) {
            uint256 poolBal = usdc.balanceOf(address(this));
            if (poolBal >= payoutAmount) {
                require(usdc.transfer(sub.farmer, payoutAmount), "USDC pool transfer failed");
            } else {
                require(usdc.transferFrom(msg.sender, sub.farmer, payoutAmount), "USDC transferFrom failed");
            }
            emit USDCPayoutSettled(id, sub.farmer, payoutAmount);
        }
    }
}

