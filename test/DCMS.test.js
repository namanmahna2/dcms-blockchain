const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Dcms", function () {
    let Dcms;
    let dcms;
    let owner;
    let student1;
    let student2;

    beforeEach(async function () {
        [owner, student1, student2] = await ethers.getSigners();

        const Dcms = await ethers.getContractFactory("Dcms");
        dcms = await Dcms.deploy(owner.address);
        await dcms.waitForDeployment(); 

    });

    it("deploys with the correct owner", async function () {
        expect(await dcms.owner()).to.equal(owner.address);
    });

    describe("safeMint", function () {
        it("allows only the owner to mint", async function () {
            const uri = "ipfs://degree1";

            // Owner can mint
            await expect(dcms.safeMint(student1.address, uri))
                .to.emit(dcms, "DegreeIssued")
                .withArgs(0, student1.address, await getBlockTimestamp());

            // Non-owner cannot mint
            await expect(
                dcms.connect(student1).safeMint(student1.address, uri)
            )
                .to.be.revertedWithCustomError(dcms, "OwnableUnauthorizedAccount")
                .withArgs(student1.address); // ✅

        });

        it("mints NFT to the student with correct tokenId and URI", async function () {
            const uri1 = "ipfs://degree1";
            const uri2 = "ipfs://degree2";

            // Mint first degree
            const tx1 = await dcms.safeMint(student1.address, uri1);
            await tx1.wait();

            expect(await dcms.currentTokenId()).to.equal(1);
            expect(await dcms.ownerOf(0)).to.equal(student1.address);
            expect(await dcms.tokenURI(0)).to.equal(uri1);

            // Mint second degree
            const tx2 = await dcms.safeMint(student2.address, uri2);
            await tx2.wait();

            expect(await dcms.currentTokenId()).to.equal(2);
            expect(await dcms.ownerOf(1)).to.equal(student2.address);
            expect(await dcms.tokenURI(1)).to.equal(uri2);
        });

        it("emits DegreeIssued event with correct parameters", async function () {
            const uri = "ipfs://degree1";

            await expect(dcms.safeMint(student1.address, uri))
                .to.emit(dcms, "DegreeIssued")
                .withArgs(0, student1.address, anyUint());
        });
    });

    describe("revokeDegree", function () {
        beforeEach(async function () {
            // Mint one degree for student1 before revocation tests
            await dcms.safeMint(student1.address, "ipfs://degree1");
        });

        it("allows only the owner to revoke degrees", async function () {
            await expect(
                dcms.connect(student1).revokeDegree(0, student1.address)
            )
                .to.be.revertedWithCustomError(dcms, "OwnableUnauthorizedAccount")
                .withArgs(student1.address);  // the non-owner who called it
        });


        it("reverts if degree does not exist", async function () {
            await expect(
                dcms.revokeDegree(999, student1.address)
            ).to.be.revertedWith("Degree does not exist");
        });

        it("reverts if expected owner is incorrect", async function () {
            await expect(
                dcms.revokeDegree(0, student2.address)
            ).to.be.revertedWith("Invalid owner address");
        });

        it("sets revoked flag and emits DegreeRevoked event", async function () {
            await expect(dcms.revokeDegree(0, student1.address))
                .to.emit(dcms, "DegreeRevoked")
                .withArgs(0, owner.address, anyUint());

            expect(await dcms.isRevoked(0)).to.equal(true);
            expect(await dcms.revoked(0)).to.equal(true);
        });

        it("cannot revoke the same degree twice", async function () {
            await dcms.revokeDegree(0, student1.address);

            await expect(
                dcms.revokeDegree(0, student1.address)
            ).to.be.revertedWith("Degree already revoked");
        });
    });

    describe("tokenURI", function () {
        it("reverts for revoked tokens", async function () {
            await dcms.safeMint(student1.address, "ipfs://degree1");
            await dcms.revokeDegree(0, student1.address);

            await expect(dcms.tokenURI(0)).to.be.revertedWith("Degree is revoked");
        });

        it("returns correct URI for non-revoked tokens", async function () {
            const uri = "ipfs://degree1";
            await dcms.safeMint(student1.address, uri);

            expect(await dcms.tokenURI(0)).to.equal(uri);
        });
    });

    describe("tokenOwner & helper views", function () {
        it("tokenOwner returns the same as ownerOf for existing tokens", async function () {
            await dcms.safeMint(student1.address, "ipfs://degree1");
            expect(await dcms.tokenOwner(0)).to.equal(student1.address);
        });

        it("currentTokenId returns next token id", async function () {
            expect(await dcms.currentTokenId()).to.equal(0);
            await dcms.safeMint(student1.address, "ipfs://degree1");
            expect(await dcms.currentTokenId()).to.equal(1);
        });
    });
});

/**
 * Helpers
 */

// Some versions of Chai/Hardhat need a workaround for "any uint" in events
function anyUint() {
    return (value) => typeof value === "bigint" || typeof value === "number";
}

// Fallback helper if you need a current timestamp in some assertion
async function getBlockTimestamp() {
    const latest = await ethers.provider.getBlock("latest");
    return latest.timestamp;
}

// Small helper to support both string and custom-error style reverts
require("chai").use(function (chai) {
    const Assertion = chai.Assertion;

    Assertion.addMethod("revertedWithCustomErrorOrString", function (expectedMessage) {
        const promise = this._obj;

        const msg =
            "expected transaction to be reverted with " +
            expectedMessage +
            ", but it did not revert or reverted with a different reason";

        const derivedPromise = promise.then(
            () => {
                throw new Error(msg);
            },
            (error) => {
                if (!error.message.includes(expectedMessage)) {
                    throw new Error(msg + " (actual: " + error.message + ")");
                }
            }
        );

        this.then = derivedPromise.then.bind(derivedPromise);
        this.catch = derivedPromise.catch.bind(derivedPromise);
        return this;
    });
});
