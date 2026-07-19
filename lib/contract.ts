export const REGISTRY_ABI = [
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "farmer", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "crop", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "location", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "evidenceHash", "type": "string" }
    ],
    "name": "FarmSubmitted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "id", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "verifier", "type": "address" },
      { "indexed": false, "internalType": "bool", "name": "verified", "type": "bool" },
      { "indexed": false, "internalType": "uint256", "name": "confidence", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "payoutAmount", "type": "uint256" }
    ],
    "name": "FarmVerified",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "nextSubmissionId",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "name": "submissions",
    "outputs": [
      { "internalType": "uint256", "name": "id", "type": "uint256" },
      { "internalType": "address", "name": "farmer", "type": "address" },
      { "internalType": "string", "name": "crop", "type": "string" },
      { "internalType": "string", "name": "location", "type": "string" },
      { "internalType": "string", "name": "evidenceHash", "type": "string" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
      { "internalType": "bool", "name": "verified", "type": "bool" },
      { "internalType": "address", "name": "verifier", "type": "address" },
      { "internalType": "uint256", "name": "confidence", "type": "uint256" },
      { "internalType": "uint256", "name": "payoutAmount", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "crop", "type": "string" },
      { "internalType": "string", "name": "location", "type": "string" },
      { "internalType": "string", "name": "evidenceHash", "type": "string" }
    ],
    "name": "submitEvidence",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "id", "type": "uint256" },
      { "internalType": "bool", "name": "verified", "type": "bool" },
      { "internalType": "uint256", "name": "confidence", "type": "uint256" },
      { "internalType": "uint256", "name": "payoutAmount", "type": "uint256" }
    ],
    "name": "verifySubmission",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

export const REGISTRY_BYTECODE = "0x608060405234801561000f575f80fd5b506110408061001d5f395ff3fe608060405234801561000f575f80fd5b506004361061005b575f3560e01c806335b96901146100605780634c78e72b14610078578063a460c040146100a8578063ad73349e146100d8575f80fd5b5f80fd5b34801561006c575f80fd5b505f5460405190815260200160405180910390f35b6100a68036036080121561008e575f80fd5b503561009e60243560443560643561017e565b005b3480156100b4575f80fd5b506100c66004356024356044356102aa565b60405190815260200160405180910390f35b3480156100e4575f80fd5b5061010a6004356103fe565b60405161016c9a99989796959493929190825233602082015260408201526060820152608082015260a082015260c082015260e082015261010082015250016104bc565b60405180910390f35b60015f8190556040513390600b80840152600d8084018652600c80840188525f84525f600e84015560128084019250600f808401915060108084019050606080850190820184518060200260200101909252835160208401825250602001925050505b8181101561026057808201518184015550600101610243565b505f905b8181101561028357808201518184015550600101610266565b505f905b818110156102a357808201518184015550600101610289565b505093929190505050565b60015f82815481106102bb57fe5b905f5260205f2090600a02018054156102e3575f80fd5b6006810201546102f5575f80fd5b6006810201869055600781020133905560088102018590556009810201849055337ffd694931a29352e850bdfcae8666579bd66c72e3ffbbfefd4d98a05c6e8cd83d868685846040516103e094939291908252602082015260408201526060820152608082015250016104bc565b60405180910390f15050505050565b60015f828154811061040f57fe5b905f5260205f2090600a02019050805480151561043d57306001820201556040513390600b80840152600d8084018652600c80840188525f84525f600e84015560128084019250600f808401915060108084019050606080850190820184518060200260200101909252835160208401825250602001925050505b818110156104c4578082015181840155506001016104a7565b505f905b818110156104e7578082015181840155506001016104ca565b505f905b81811015610507578082015181840155506001016104ed565b50505b600181020154331415610471576002810201805460405180602001604052808290529061046990600384020161050c565b90505b6003810201805460405180602001604052808290529061048f90600484020161050c565b90505b600481020180546040518060200160405280829052906104ad90600584020161050c565b90505b815460058202015460068202015460078202016001901515908b908b908b908b908b908b906040518060200160405280829052509b505050505050505050505090565b5090565b815480600181146105655780601f1061053b57610100808354040283529160200190610590565b820191905f525f20905b81548152906001019060200180831161054b57829003601f1682019150505b5091505090565b8154601f81146105bf5780601f10610595576101008083540402835291602001906105ea565b820191905f525f20905b8154815290600101906020018083116105a557829003601f1682019150505b5091505090565b8154601f81146106195780601f106105f057610100808354040283529160200190610644565b820191905f525f20905b81548152906001019060200180831161060057829003601f1682019150505b509150509056fea26469706673582212204c321481b0a88ef192b0c362a4d33458ff62df1846c4f02f90ab5880f0814f8864736f6c63430008140033";
