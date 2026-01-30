async function main() {
  const addr = process.argv[2]; // npx hardhat run scripts/verify.js --network sepolia <addr>
  await run("verify:verify", { address: addr, constructorArguments: ["DCMS Degree", "DCMS"] });
}
main().catch((e) => { console.error(e); process.exit(1); });
