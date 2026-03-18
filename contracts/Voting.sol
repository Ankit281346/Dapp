// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Voting {
    struct Candidate {
        string name;
        uint256 voteCount;
    }

    address public owner;
    bool public electionActive;
    uint256 public totalVotes;

    Candidate[] private candidates;
    mapping(address => bool) public hasVoted;

    event VoteCast(address indexed voter, uint256 indexed candidateIndex);
    event ElectionStatusChanged(bool active);

    constructor(string[] memory candidateNames) {
        require(candidateNames.length >= 2, "Need at least 2 candidates");

        owner = msg.sender;
        electionActive = true;

        for (uint256 i = 0; i < candidateNames.length; i++) {
            candidates.push(Candidate({name: candidateNames[i], voteCount: 0}));
        }
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function vote(uint256 candidateIndex) external {
        require(electionActive, "Election is not active");
        require(!hasVoted[msg.sender], "Address has already voted");
        require(candidateIndex < candidates.length, "Invalid candidate");

        hasVoted[msg.sender] = true;
        candidates[candidateIndex].voteCount += 1;
        totalVotes += 1;

        emit VoteCast(msg.sender, candidateIndex);
    }

    function setElectionActive(bool active) external onlyOwner {
        electionActive = active;
        emit ElectionStatusChanged(active);
    }

    function getCandidateCount() external view returns (uint256) {
        return candidates.length;
    }

    function getCandidate(uint256 index) external view returns (string memory name, uint256 voteCount) {
        require(index < candidates.length, "Invalid candidate");
        Candidate memory c = candidates[index];
        return (c.name, c.voteCount);
    }

    function getWinningCandidate() external view returns (string memory name, uint256 voteCount) {
        require(candidates.length > 0, "No candidates");

        uint256 winnerIndex = 0;
        uint256 highestVotes = candidates[0].voteCount;

        for (uint256 i = 1; i < candidates.length; i++) {
            if (candidates[i].voteCount > highestVotes) {
                highestVotes = candidates[i].voteCount;
                winnerIndex = i;
            }
        }

        Candidate memory winner = candidates[winnerIndex];
        return (winner.name, winner.voteCount);
    }
}
