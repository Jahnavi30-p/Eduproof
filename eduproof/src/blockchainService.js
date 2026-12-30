import Web3 from "web3";

const CONTRACT_ADDRESS = "0xeB30f1A9fa0a95903eB87C1EA95c9bFa290CFa27";

const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "fileHash", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "studentEmail", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "assignmentName", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "AssignmentSubmitted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "fileHash", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "status", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "AssignmentReviewed",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "fileHash", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "aiScore", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "AIScanned",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_studentEmail", "type": "string" },
      { "internalType": "string", "name": "_assignmentName", "type": "string" },
      { "internalType": "string", "name": "_fileHash", "type": "string" },
      { "internalType": "string", "name": "_ipfsHash", "type": "string" }
    ],
    "name": "submitAssignment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_fileHash", "type": "string" },
      { "internalType": "string", "name": "_aiScore", "type": "string" }
    ],
    "name": "updateAIScore",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_fileHash", "type": "string" },
      { "internalType": "string", "name": "_status", "type": "string" }
    ],
    "name": "reviewAssignment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_fileHash", "type": "string" }
    ],
    "name": "verifyByHash",
    "outputs": [
      { "internalType": "string", "name": "studentEmail", "type": "string" },
      { "internalType": "string", "name": "assignmentName", "type": "string" },
      { "internalType": "string", "name": "ipfsHash", "type": "string" },
      { "internalType": "string", "name": "aiScore", "type": "string" },
      { "internalType": "string", "name": "status", "type": "string" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" },
      { "internalType": "bool", "name": "exists", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalSubmissions",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

let web3;
let contract;

export const initBlockchain = async () => {
  try {
    web3 = new Web3("http://127.0.0.1:8545");
    contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
    const accounts = await web3.eth.getAccounts();
    console.log("✅ Blockchain connected!", accounts[0]);
    return { web3, contract, accounts };
  } catch (error) {
    console.error("❌ Blockchain connection failed:", error);
    throw error;
  }
};

// Called when student uploads assignment
export const submitToBlockchain = async (studentEmail, assignmentName, fileHash, ipfsHash) => {
  try {
    if (!web3) await initBlockchain();
    const accounts = await web3.eth.getAccounts();
    const tx = await contract.methods
      .submitAssignment(studentEmail, assignmentName, fileHash, ipfsHash)
      .send({ from: accounts[0], gas: 500000 });
    console.log("✅ Submitted to blockchain! TX:", tx.transactionHash);
    return tx.transactionHash;
  } catch (error) {
    console.error("❌ Blockchain submit failed:", error);
    return null;
  }
};

// Called when faculty runs AI scan
export const updateAIScoreOnChain = async (fileHash, aiScore) => {
  try {
    if (!web3) await initBlockchain();
    const accounts = await web3.eth.getAccounts();
    const tx = await contract.methods
      .updateAIScore(fileHash, aiScore)
      .send({ from: accounts[0], gas: 200000 });
    console.log("✅ AI Score updated on blockchain! TX:", tx.transactionHash);
    return tx.transactionHash;
  } catch (error) {
    console.error("❌ AI Score update failed:", error);
    return null;
  }
};

// Called when faculty approves or rejects
export const reviewOnBlockchain = async (fileHash, status) => {
  try {
    if (!web3) await initBlockchain();
    const accounts = await web3.eth.getAccounts();
    const tx = await contract.methods
      .reviewAssignment(fileHash, status)
      .send({ from: accounts[0], gas: 200000 });
    console.log("✅ Review saved on blockchain! TX:", tx.transactionHash);
    return tx.transactionHash;
  } catch (error) {
    console.error("❌ Blockchain review failed:", error);
    return null;
  }
};

// Called in Verify page - search by fileHash
export const verifyOnBlockchain = async (fileHash) => {
  try {
    if (!web3) await initBlockchain();
    const result = await contract.methods.verifyByHash(fileHash).call();
    return {
      studentEmail: result.studentEmail,
      assignmentName: result.assignmentName,
      ipfsHash: result.ipfsHash,
      aiScore: result.aiScore,
      status: result.status,
      timestamp: new Date(Number(result.timestamp) * 1000).toLocaleString(),
      exists: result.exists
    };
  } catch (error) {
    console.error("❌ Blockchain verify failed:", error);
    return null;
  }
};