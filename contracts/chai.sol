// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

contract Lock {
    struct Memo {
        string name;
        string message;
        address from;
        uint timestamp;
    }

    Memo[] private memos;
    address payable public owner;

    constructor() {
        owner = payable(msg.sender);
    }

    modifier isOwner() {
        require(msg.sender == owner, "Only owner can access this function");
        _;
    }

    modifier checkMsgValue() {
        require(msg.value > 0, "You must send some Ether!");
        _;
    }

    function buyChai(string memory name, string memory message)
        public
        payable
        checkMsgValue
    {
        owner.transfer(msg.value);
        memos.push(Memo(name, message, msg.sender, block.timestamp));
    }

    function getMemos() public view isOwner returns (Memo[] memory) {
        return memos;
    }
}
