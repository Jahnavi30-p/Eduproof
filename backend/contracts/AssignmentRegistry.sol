// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AssignmentRegistry {

    address public owner;

    struct Submission {
        string studentEmail;
        string assignmentName;
        string fileHash;
        string ipfsHash;
        string aiScore;
        string status;
        uint256 timestamp;
        bool exists;
    }

    mapping(string => Submission) private submissions; // fileHash => Submission
    string[] public allHashes;

    event AssignmentSubmitted(string fileHash, string studentEmail, string assignmentName, uint256 timestamp);
    event AssignmentReviewed(string fileHash, string status, uint256 timestamp);
    event AIScanned(string fileHash, string aiScore, uint256 timestamp);

    constructor() {
        owner = msg.sender;
    }

    // Called when student uploads assignment
    function submitAssignment(
        string memory _studentEmail,
        string memory _assignmentName,
        string memory _fileHash,
        string memory _ipfsHash
    ) public {
        require(bytes(_fileHash).length > 0, "File hash required");
        require(!submissions[_fileHash].exists, "Already submitted");

        submissions[_fileHash] = Submission({
            studentEmail: _studentEmail,
            assignmentName: _assignmentName,
            fileHash: _fileHash,
            ipfsHash: _ipfsHash,
            aiScore: "Not Scanned",
            status: "Needs AI Scan",
            timestamp: block.timestamp,
            exists: true
        });

        allHashes.push(_fileHash);

        emit AssignmentSubmitted(_fileHash, _studentEmail, _assignmentName, block.timestamp);
    }

    // Called when faculty runs AI scan
    function updateAIScore(
        string memory _fileHash,
        string memory _aiScore
    ) public {
        require(submissions[_fileHash].exists, "Submission not found");
        submissions[_fileHash].aiScore = _aiScore;
        submissions[_fileHash].status = "Pending Faculty";
        emit AIScanned(_fileHash, _aiScore, block.timestamp);
    }

    // Called when faculty approves or rejects
    function reviewAssignment(
        string memory _fileHash,
        string memory _status
    ) public {
        require(submissions[_fileHash].exists, "Submission not found");
        submissions[_fileHash].status = _status;
        emit AssignmentReviewed(_fileHash, _status, block.timestamp);
    }

    // Used in Verify page - search by fileHash
    function verifyByHash(string memory _fileHash)
        public view returns (
            string memory studentEmail,
            string memory assignmentName,
            string memory ipfsHash,
            string memory aiScore,
            string memory status,
            uint256 timestamp,
            bool exists
        )
    {
        Submission memory s = submissions[_fileHash];
        return (
            s.studentEmail,
            s.assignmentName,
            s.ipfsHash,
            s.aiScore,
            s.status,
            s.timestamp,
            s.exists
        );
    }

    function getTotalSubmissions() public view returns (uint256) {
        return allHashes.length;
    }
}