import Web3 from "web3";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";

const BADGE_CONTRACT_ADDRESS = "0x1fBb28a9AE1784a90e0c0aC680b063809345c65B";

const BADGE_CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": false, "internalType": "string", "name": "badgeId", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "studentEmail", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "title", "type": "string" },
      { "indexed": false, "internalType": "address", "name": "issuedBy", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "name": "BadgeIssued",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_badgeId", "type": "string" },
      { "internalType": "string", "name": "_studentEmail", "type": "string" },
      { "internalType": "string", "name": "_studentUid", "type": "string" },
      { "internalType": "uint8", "name": "_badgeType", "type": "uint8" },
      { "internalType": "string", "name": "_title", "type": "string" },
      { "internalType": "string", "name": "_description", "type": "string" },
      { "internalType": "string", "name": "_issuedBy", "type": "string" }
    ],
    "name": "issueBadge",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "_badgeId", "type": "string" }
    ],
    "name": "verifyBadge",
    "outputs": [
      { "internalType": "string", "name": "studentEmail", "type": "string" },
      { "internalType": "string", "name": "studentUid", "type": "string" },
      { "internalType": "string", "name": "badgeType", "type": "string" },
      { "internalType": "string", "name": "title", "type": "string" },
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "string", "name": "issuedBy", "type": "string" },
      { "internalType": "uint256", "name": "issuedAt", "type": "uint256" },
      { "internalType": "bool", "name": "exists", "type": "bool" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalBadges",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
];

let web3;
let badgeContract;

export const initBadgeBlockchain = async () => {
  try {
    web3 = new Web3("http://127.0.0.1:8545");
    badgeContract = new web3.eth.Contract(BADGE_CONTRACT_ABI, BADGE_CONTRACT_ADDRESS);
    const accounts = await web3.eth.getAccounts();
    console.log("✅ Badge Blockchain connected!", accounts[0]);
    return { web3, badgeContract, accounts };
  } catch (error) {
    console.warn("⚠️ Badge Blockchain not available, will use Firebase only");
    return null;
  }
};

// Issue a badge on blockchain
export const issueBadgeOnChain = async (
  badgeId,
  studentEmail,
  studentUid,
  badgeType,
  title,
  description,
  issuedBy
) => {
  try {
    if (!web3) await initBadgeBlockchain();
    if (!web3) return null;

    const accounts = await web3.eth.getAccounts();
    const badgeTypeNum = badgeType === "Assignment Excellence" ? 0 : 1;

    const tx = await badgeContract.methods
      .issueBadge(
        badgeId,
        studentEmail,
        studentUid,
        badgeTypeNum,
        title,
        description,
        issuedBy
      )
      .send({ from: accounts[0], gas: 500000 });

    console.log("✅ Badge issued on blockchain! TX:", tx.transactionHash);
    return tx.transactionHash;
  } catch (error) {
    console.warn("⚠️ Blockchain issue skipped (Ganache not running):", error.message);
    return null;
  }
};

// ✅ FIXED: Firebase first, blockchain as bonus
export const verifyBadgeOnChain = async (badgeId) => {
  try {
    // ── STEP 1: Always check Firebase first (works without Ganache) ──
    const q = query(collection(db, "badges"), where("badgeId", "==", badgeId));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const data = snapshot.docs[0].data();

      let issuedAt = "Unknown";
      if (data.issuedAt?.toDate) {
        issuedAt = data.issuedAt.toDate().toLocaleString();
      } else if (data.issuedAt) {
        issuedAt = new Date(data.issuedAt).toLocaleString();
      }

      console.log("✅ Badge found in Firebase!");

      // ── STEP 2: Try blockchain too (optional, just for the verified label) ──
      let verifiedOnChain = false;
      try {
        if (!web3) await initBadgeBlockchain();
        if (web3 && badgeContract) {
          const result = await badgeContract.methods.verifyBadge(badgeId).call();
          verifiedOnChain = result.exists;
        }
      } catch (chainErr) {
        console.warn("⚠️ Blockchain check skipped:", chainErr.message);
      }

      return {
        studentEmail: data.studentEmail || "",
        studentUid: data.studentUid || "",
        badgeType: data.badgeType || "",
        title: data.title || "",
        description: data.description || "",
        issuedBy: data.issuedBy || "",
        batchId: data.batchId || "",
        issuedAt,
        verifiedOnChain,
        exists: true,
      };
    }

    // ── STEP 3: Not in Firebase, try blockchain directly ──
    console.warn("⚠️ Badge not found in Firebase, trying blockchain...");
    try {
      if (!web3) await initBadgeBlockchain();
      if (web3 && badgeContract) {
        const result = await badgeContract.methods.verifyBadge(badgeId).call();
        if (result.exists) {
          return {
            studentEmail: result.studentEmail,
            studentUid: result.studentUid,
            badgeType: result.badgeType,
            title: result.title,
            description: result.description,
            issuedBy: result.issuedBy,
            batchId: "",
            issuedAt: new Date(Number(result.issuedAt) * 1000).toLocaleString(),
            verifiedOnChain: true,
            exists: true,
          };
        }
      }
    } catch (chainErr) {
      console.warn("⚠️ Blockchain fallback failed:", chainErr.message);
    }

    return { exists: false };

  } catch (error) {
    console.error("❌ Badge verify failed:", error);
    return { exists: false };
  }
};
