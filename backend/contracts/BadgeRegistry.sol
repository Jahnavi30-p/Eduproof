// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BadgeRegistry {

    address public owner;

    enum BadgeType { AssignmentExcellence, ParticipationCredit }

    struct Badge {
        string badgeId;
        string studentEmail;
        string studentUid;
        BadgeType badgeType;
        string title;
        string description;
        string issuedBy;
        uint256 issuedAt;
        bool exists;
    }

    mapping(string => Badge) private badges; // badgeId => Badge
    mapping(string => string[]) private studentBadges; // studentUid => badgeIds[]
    string[] public allBadgeIds;

    event BadgeIssued(
        string badgeId,
        string studentEmail,
        string title,
        address issuedBy,
        uint256 timestamp
    );

    constructor() {
        owner = msg.sender;
    }

    function issueBadge(
        string memory _badgeId,
        string memory _studentEmail,
        string memory _studentUid,
        uint8 _badgeType,
        string memory _title,
        string memory _description,
        string memory _issuedBy
    ) public {
        require(bytes(_badgeId).length > 0, "Badge ID required");
        require(!badges[_badgeId].exists, "Badge already exists");

        badges[_badgeId] = Badge({
            badgeId: _badgeId,
            studentEmail: _studentEmail,
            studentUid: _studentUid,
            badgeType: BadgeType(_badgeType),
            title: _title,
            description: _description,
            issuedBy: _issuedBy,
            issuedAt: block.timestamp,
            exists: true
        });

        studentBadges[_studentUid].push(_badgeId);
        allBadgeIds.push(_badgeId);

        emit BadgeIssued(_badgeId, _studentEmail, _title, msg.sender, block.timestamp);
    }

    function verifyBadge(string memory _badgeId)
        public view returns (
            string memory studentEmail,
            string memory studentUid,
            string memory badgeType,
            string memory title,
            string memory description,
            string memory issuedBy,
            uint256 issuedAt,
            bool exists
        )
    {
        Badge memory b = badges[_badgeId];

        string memory typeStr;
        if (b.badgeType == BadgeType.AssignmentExcellence) typeStr = "Assignment Excellence";
        else typeStr = "Participation Credit";

        return (
            b.studentEmail,
            b.studentUid,
            typeStr,
            b.title,
            b.description,
            b.issuedBy,
            b.issuedAt,
            b.exists
        );
    }

    function getTotalBadges() public view returns (uint256) {
        return allBadgeIds.length;
    }
}