// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title WoodcockToken
 * @dev A simple ERC-20 token for the Woodcock platform rewards
 */
contract WoodcockToken is ERC20, Ownable {
    
    // Token configuration
    string private _name = "Woodcock Token";
    string private _symbol = "WOOD";
    uint8 private _decimals = 18;
    
    // Maximum supply
    uint256 private constant MAX_SUPPLY = 1000000000 * 10**18; // 1 billion tokens
    
    // Minting allowance
    mapping(address => bool) public minters;
    
    // Events
    event MinterAdded(address indexed minter);
    event MinterRemoved(address indexed minter);
    event TokensBurned(address indexed from, uint256 amount);
    
    constructor() ERC20(_name, _symbol) Ownable(msg.sender) {
        // Mint initial supply to owner
        _mint(msg.sender, 100000000 * 10**18); // 100 million initial
    }
    
    /**
     * @dev Override decimals to return custom decimals
     */
    function decimals() public view virtual override returns (uint8) {
        return _decimals;
    }
    
    /**
     * @dev Function to mint new tokens
     * @param to The address that will receive the minted tokens
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyMinter {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }
    
    /**
     * @dev Function to burn tokens
     * @param amount The amount of tokens to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }
    
    /**
     * @dev Add a minter address
     * @param minter The address to add as a minter
     */
    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
        emit MinterAdded(minter);
    }
    
    /**
     * @dev Remove a minter address
     * @param minter The address to remove as a minter
     */
    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
        emit MinterRemoved(minter);
    }
    
    /**
     * @dev Modifier to check if caller is a minter
     */
    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner(), "Not authorized to mint");
        _;
    }
    
    /**
     * @dev Get token info
     */
    function getTokenInfo() external view returns (string memory name_, string memory symbol_, uint256 supply_, uint256 maxSupply_) {
        return (_name, _symbol, totalSupply(), MAX_SUPPLY);
    }
}