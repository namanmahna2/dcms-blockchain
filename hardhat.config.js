require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || "";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const PRIVATE_KEY_ = process.env.PRIVATE_KEY_

module.exports = {
  solidity: "0.8.30",
  mocha: {
    reporter: "mochawesome",
    reporterOptions: {
      reportDir: "mochawesome-report",
      reportFilename: "dcms-test-report",
      quiet: true,
      overwrite: true,
      html: true,
      json: true,
    },
  },
  networks: {
    hardhat: {},
    ganache: {
      // url: SEPOLIA_RPC_URL,
      url: "http://127.0.0.1:8545",
      // accounts: PRIVATE_KEY_ ? [PRIVATE_KEY_] : [],
      accounts: PRIVATE_KEY_ ? [PRIVATE_KEY_] : [],
    },
  },
};


// require("@nomicfoundation/hardhat-toolbox");
// require("dotenv").config();

// const { PRIVATE_KEY, PRIVATE_KEY_, INFURA_API_KEY, ETHERSCAN_API_KEY } = process.env;

// module.exports = {
//   solidity: "0.8.24",
//   networks: {
//     hardhat: {},

//     // ✅ Local Ganache Network
//     ganache: {
//       url: "http://127.0.0.1:8545",
//       accounts: PRIVATE_KEY_ ? [PRIVATE_KEY_] : [],
//     },

//     sepolia: {
//       url: `https://sepolia.infura.io/v3/${INFURA_API_KEY}`,
//       accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
//     },
//   },

//   etherscan: {
//     apiKey: ETHERSCAN_API_KEY,
//   },
// };



