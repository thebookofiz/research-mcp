import { multiVault } from "../setup.js";
import { toHex } from "viem";
export function registerTermCurveInfoTool(server) {
    server.tool("term_curve_info", "Get all available info from contract methods using termId and curveId. Uses calculateAtomId to generate termId from atom data.", {
        atomData: {
            type: "string",
            description: "The atom data to calculate termId from (defaults to 'hello world')"
        }
    }, async (args) => {
        const atomData = args.atomData || "hello world";
        const curves = [1, 2]; // Only curves 1 and 2 as specified
        try {
            // Calculate the termId from atom data
            const atomDataBytes = toHex(atomData);
            const termId = await multiVault.read.calculateAtomId([atomDataBytes]);
            const results = {
                atomData,
                termId,
                curves: {}
            };
            // For each curve, fetch all available info
            for (const curveId of curves) {
                const curveResults = {};
                try {
                    // Methods that take termId and curveId
                    const methods = [
                        'convertToAssets',
                        'convertToShares',
                        'currentSharePrice',
                        'getShares',
                        'getVault',
                        'previewAtomCreate',
                        'previewDeposit',
                        'previewRedeem',
                        'previewTripleCreate'
                    ];
                    for (const method of methods) {
                        try {
                            switch (method) {
                                case 'convertToAssets':
                                    // convertToAssets(termId, bondingCurveId, shares)
                                    curveResults[method] = await multiVault.read.convertToAssets([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 share in wei
                                    ]);
                                    break;
                                case 'convertToShares':
                                    // convertToShares(termId, curveId, assets)
                                    curveResults[method] = await multiVault.read.convertToShares([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 asset in wei
                                    ]);
                                    break;
                                case 'currentSharePrice':
                                    // currentSharePrice(termId, curveId)
                                    curveResults[method] = await multiVault.read.currentSharePrice([
                                        termId,
                                        BigInt(curveId)
                                    ]);
                                    break;
                                case 'getShares':
                                    // getShares(account, termId, curveId) - using zero address as default
                                    curveResults[method] = await multiVault.read.getShares([
                                        "0x0000000000000000000000000000000000000000",
                                        termId,
                                        BigInt(curveId)
                                    ]);
                                    break;
                                case 'getVault':
                                    // getVault(termId, curveId)
                                    const vaultResult = await multiVault.read.getVault([
                                        termId,
                                        BigInt(curveId)
                                    ]);
                                    curveResults[method] = {
                                        totalAssets: vaultResult[0],
                                        totalShares: vaultResult[1]
                                    };
                                    break;
                                case 'previewAtomCreate':
                                    // previewAtomCreate(termId, curveId, assets)
                                    const atomCreateResult = await multiVault.read.previewAtomCreate([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 asset in wei
                                    ]);
                                    curveResults[method] = {
                                        shares: atomCreateResult[0],
                                        assetsAfterFixedFees: atomCreateResult[1],
                                        assetsAfterFees: atomCreateResult[2]
                                    };
                                    break;
                                case 'previewDeposit':
                                    // previewDeposit(termId, curveId, assets)
                                    const depositResult = await multiVault.read.previewDeposit([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 asset in wei
                                    ]);
                                    curveResults[method] = {
                                        shares: depositResult[0],
                                        assetsAfterFees: depositResult[1]
                                    };
                                    break;
                                case 'previewRedeem':
                                    // previewRedeem(termId, curveId, assets)
                                    const redeemResult = await multiVault.read.previewRedeem([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 asset in wei
                                    ]);
                                    curveResults[method] = {
                                        shares: redeemResult[0],
                                        assetsAfterFees: redeemResult[1]
                                    };
                                    break;
                                case 'previewTripleCreate':
                                    // previewTripleCreate(termId, curveId, assets)
                                    const tripleCreateResult = await multiVault.read.previewTripleCreate([
                                        termId,
                                        BigInt(curveId),
                                        BigInt(1000000000000000000) // 1 asset in wei
                                    ]);
                                    curveResults[method] = {
                                        shares: tripleCreateResult[0],
                                        assetsAfterFixedFees: tripleCreateResult[1],
                                        assetsAfterFees: tripleCreateResult[2]
                                    };
                                    break;
                            }
                        }
                        catch (error) {
                            curveResults[method] = {
                                error: error.message
                            };
                        }
                    }
                    // Additional methods that only take termId (not curve-specific)
                    if (curveId === curves[0]) { // Only run once, not per curve
                        try {
                            results.termOnlyMethods = {};
                            // getVaultType(termId)
                            results.termOnlyMethods.getVaultType = await multiVault.read.getVaultType([termId]);
                            // isAtom(atomId) - using termId as atomId
                            results.termOnlyMethods.isAtom = await multiVault.read.isAtom([termId]);
                            // isCounterTriple(termId)
                            results.termOnlyMethods.isCounterTriple = await multiVault.read.isCounterTriple([termId]);
                            // isTriple(termId)
                            results.termOnlyMethods.isTriple = await multiVault.read.isTriple([termId]);
                            // isTermCreated(id)
                            results.termOnlyMethods.isTermCreated = await multiVault.read.isTermCreated([termId]);
                            // getAtom(atomId) - using termId as atomId
                            results.termOnlyMethods.getAtom = await multiVault.read.getAtom([termId]);
                        }
                        catch (error) {
                            results.termOnlyMethods = {
                                error: error.message
                            };
                        }
                    }
                }
                catch (error) {
                    curveResults.error = error.message;
                }
                results.curves[curveId] = curveResults;
            }
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify(results, (key, value) => {
                            // Convert BigInt to string for JSON serialization
                            if (typeof value === 'bigint') {
                                return value.toString();
                            }
                            return value;
                        }, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: "text",
                        text: `Error: ${error.message}`
                    }]
            };
        }
    });
}
