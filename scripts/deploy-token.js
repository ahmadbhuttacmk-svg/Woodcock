const hre = require("hardhat");

async function main() {
  console.log("Deploying WoodcockToken...");

  // Get the contract factory
  const WoodcockToken = await hre.ethers.getContractFactory("WoodcockToken");

  // Deploy the contract
  const token = await WoodcockToken.deploy();
  
  await token.deployed();

  console.log(`WoodcockToken deployed to: ${token.address}`);
  
  // Get token info
  const [name, symbol, supply, maxSupply] = await token.getTokenInfo();
  console.log(`Token Name: ${name}`);
  console.log(`Token Symbol: ${symbol}`);
  console.log(`Current Supply: ${hre.ethers.formatEther(supply)}`);
  console.log(`Max Supply: ${hre.ethers.formatEther(maxSupply)}`);
  
  // Save deployment address to .env
  console.log("\nAdd this to your .env file:");
  console.log(`TOKEN_ADDRESS=${token.address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });