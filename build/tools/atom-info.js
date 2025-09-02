import { z } from "zod";
import { multiVault, account } from "../setup.js";
import { toHex } from "viem";
export function registerAtomInfoTool(server) {
    server.tool("atom_info", "Get atom information from contract methods using termId and curveId. Uses calculateAtomId to generate termId from atom data.", {
        atomData: z.string().describe("The atom data to calculate termId from")
    }, async ({ atomData }) => {
        try {
            // Convert string to bytes
            // Calculate atom ID using the contract method
            const atomId = await multiVault.read.calculateAtomId([toHex(atomData)]);
            // Check if atom exists
            const atomExists = await multiVault.read.isAtom([atomId]);
            let atomInfo = {
                atomData: atomData,
                atomId: atomId,
                atomIdHex: atomId,
                exists: atomExists
            };
            if (atomExists) {
                // Get atom data from contract
                const storedAtomData = await multiVault.read.getAtom([atomId]);
                // Get bonding curve config for default curve ID
                const bondingConfig = await multiVault.read.getBondingCurveConfig();
                const defaultCurveId = bondingConfig.defaultCurveId;
                // Get current share price, vault info, and user shares
                const [sharePrice, vaultInfo, userShares] = await Promise.all([
                    multiVault.read.currentSharePrice([atomId, defaultCurveId]).catch(() => null),
                    multiVault.read.getVault([atomId, defaultCurveId]).catch(() => null),
                    account ? multiVault.read.getShares([account.address, atomId, defaultCurveId]).catch(() => null) : null
                ]);
                atomInfo = {
                    ...atomInfo,
                    storedAtomData: storedAtomData,
                    defaultCurveId: defaultCurveId.toString(),
                    sharePrice: sharePrice?.toString() || "0",
                    vaultInfo: vaultInfo ? {
                        totalAssets: vaultInfo[0].toString(),
                        totalShares: vaultInfo[1].toString()
                    } : null,
                    userShares: userShares?.toString() || "0",
                    userAddress: account?.address || "No wallet connected"
                };
            }
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify(atomInfo, null, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: "text",
                        text: `Error getting atom info: ${error instanceof Error ? error.message : String(error)}`
                    }]
            };
        }
    });
}
