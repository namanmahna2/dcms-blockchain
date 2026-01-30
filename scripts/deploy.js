// const fs = require("fs");
// const path = require("path");

// async function main() {
//   const DegreeNFT = await ethers.getContractFactory("DegreeNFT");
//   const nft = await DegreeNFT.deploy("DCMS Degree", "DCMS");
//   await nft.waitForDeployment();

//   const addr = nft.target;
//   console.log("DegreeNFT deployed at:", addr);

//   const savePath = path.join(__dirname, "../deployments.json");
//   fs.writeFileSync(savePath, JSON.stringify({ DegreeNFT: addr }, null, 2));
//   console.log("Saved:", savePath);
// }

// main().catch((e) => { console.error(e); process.exit(1); });


const hre = require("hardhat")

async function main() {
    const chai = await hre.ethers.getContractFactory("Lock")
    const instanceOfContract = await chai.deploy();

    await instanceOfContract.waitForDeployment()

    console.log("Address of contrat: ", await instanceOfContract.getAddress())

    const netwrk = await hre.ethers.provider.getNetwork()
    console.log("Current network is: ", netwrk.chainId)
}

main().catch((error)=>{
    console.error(error)
    process.exitCode = 1
})