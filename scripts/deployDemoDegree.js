const hre = require("hardhat")


async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying from:", deployer.address);


    const getContract = await hre.ethers.getContractFactory("Dcms");
    const contractInstance = await getContract.deploy(deployer.address);  // <-- REQUIRED ARGUMENT

    await contractInstance.waitForDeployment();

    console.log(`Address of contract is: ${await contractInstance.getAddress()}`);
    console.log("Deploying from:", deployer.address);

    const network = await hre.ethers.provider.getNetwork();
    console.log("Current network is:", network.chainId);
}

main().catch((error) => {
    console.error(error)
    process.exitCode = 1
})