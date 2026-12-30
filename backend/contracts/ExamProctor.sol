// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ExamProctor {

    struct Violation {
        string examId;
        string studentEmail;
        string violationType;
        string logHash;
        uint256 timestamp;
    }

    Violation[] public violations;

    event ViolationStored(
        string examId,
        string studentEmail,
        string violationType,
        string logHash,
        uint256 timestamp
    );

    function storeViolation(
        string memory _examId,
        string memory _studentEmail,
        string memory _violationType,
        string memory _logHash
    ) public {

        violations.push(
            Violation({
                examId:_examId,
                studentEmail:_studentEmail,
                violationType:_violationType,
                logHash:_logHash,
                timestamp:block.timestamp
            })
        );

        emit ViolationStored(
            _examId,
            _studentEmail,
            _violationType,
            _logHash,
            block.timestamp
        );
    }

    function getViolation(uint index)
        public
        view
        returns(
            string memory,
            string memory,
            string memory,
            string memory,
            uint256
        )
    {
        Violation memory v = violations[index];

        return (
            v.examId,
            v.studentEmail,
            v.violationType,
            v.logHash,
            v.timestamp
        );
    }

    function totalViolations()
        public
        view
        returns(uint)
    {
        return violations.length;
    }
}