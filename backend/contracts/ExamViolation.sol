// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ExamViolation {

    struct ViolationLog {
        string examId;
        string studentEmail;
        string violationHash;
        uint256 timestamp;
    }

    ViolationLog[] public logs;

    event ViolationStored(
        string examId,
        string studentEmail,
        string violationHash,
        uint256 timestamp
    );

    function storeViolation(
        string memory _examId,
        string memory _studentEmail,
        string memory _violationHash
    ) public {

        logs.push(
            ViolationLog(
                _examId,
                _studentEmail,
                _violationHash,
                block.timestamp
            )
        );

        emit ViolationStored(
            _examId,
            _studentEmail,
            _violationHash,
            block.timestamp
        );
    }

    function totalLogs()
        public
        view
        returns(uint)
    {
        return logs.length;
    }

    function getLog(uint index)
        public
        view
        returns(
            string memory,
            string memory,
            string memory,
            uint256
        )
    {
        ViolationLog memory v = logs[index];

        return(
            v.examId,
            v.studentEmail,
            v.violationHash,
            v.timestamp
        );
    }
}