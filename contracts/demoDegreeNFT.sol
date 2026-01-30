// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {
    ERC721URIStorage
} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title DCMS Degree NFT Contract
 * @dev Supports minting, revocation, and event logging for anomaly detection.
 */
contract Dcms is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    // Track revoked degrees
    mapping(uint256 => bool) public revoked;

    // Events for ML detection (Revocation Burst, Suspicious Activity, etc.)
    event DegreeIssued(
        uint256 indexed tokenId,
        address indexed student,
        uint256 timestamp
    );
    event DegreeRevoked(
        uint256 indexed tokenId,
        address indexed revokedBy,
        uint256 timestamp
    );

    constructor(
        address initialOwner
    ) ERC721("dcms", "DCMS") Ownable(initialOwner) {}

    /**
     * @dev Mint a new degree NFT for a student.
     * Only the university owner can mint.
     */
    function safeMint(
        address to,
        string memory uri
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        emit DegreeIssued(tokenId, to, block.timestamp);

        return tokenId;
    }

    /**
     * @dev Revoke a degree NFT.
     * - Marks it as revoked (logical delete)
     * - Emits event for detection engines (ML or rule-based)
     */
   function revokeDegree(uint256 tokenId, address expectedOwner) 
    public 
    onlyOwner 
{
    require(_ownerOf(tokenId) != address(0), "Degree does not exist");
    require(ownerOf(tokenId) == expectedOwner, "Invalid owner address");
    require(!revoked[tokenId], "Degree already revoked");

    revoked[tokenId] = true;

    emit DegreeRevoked(tokenId, msg.sender, block.timestamp);
}
    /**
     * @dev Returns true if the tokenId is revoked.
     */
    function isRevoked(uint256 tokenId) public view returns (bool) {
        return revoked[tokenId];
    }

    function tokenURI(
        uint256 tokenId
    ) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        require(! isRevoked(tokenId), "Degree is revoked");
        return super.tokenURI(tokenId);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

     function tokenOwner(uint256 tokenId)public view returns(address){
        return _ownerOf(tokenId);
    }

    function currentTokenId() public view returns (uint256) {
        return _nextTokenId;
    }
}
