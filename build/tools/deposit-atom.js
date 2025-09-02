import { z } from "zod";
import { multiVault, account, walletClient, publicClient } from "../setup.js";
import { toHex, parseEther } from "viem";
export function registerDepositAtomTool(server) {
    server.tool("deposit_atom", "Deposit assets into an atom vault on the Intuition blockchain. If assets are not provided, uses the minimum deposit amount from the protocol configuration. Executes the deposit transaction and returns transaction details with block explorer URL.", {
        atomData: z.string().describe("The atom data string (e.g., 'chimneysweep', 'ethereum', 'alice@example.com') to deposit into"),
        assets: z.string().optional().describe("Optional deposit amount in " + publicClient.chain.nativeCurrency.symbol + " (e.g., '0.1'). If not provided, uses minimum deposit from protocol config")
    }, async ({ atomData, assets }) => {
        try {
            if (!account || !walletClient) {
                return {
                    content: [{
                            type: "text",
                            text: "Error: No wallet connected. A private key is required to perform deposits."
                        }]
                };
            }
            // Calculate atom ID using the contract method
            const atomId = await multiVault.read.calculateAtomId([toHex(atomData)]);
            // Get bonding curve config for default curve ID
            const bondingConfig = await multiVault.read.getBondingCurveConfig();
            const defaultCurveId = bondingConfig.defaultCurveId;
            // Determine deposit amount
            let depositAmount;
            if (assets) {
                depositAmount = parseEther(assets);
            }
            else {
                // Get minimum deposit from general config
                const config = await multiVault.read.getGeneralConfig();
                depositAmount = config.minDeposit;
            }
            // Execute deposit transaction
            const txHash = await multiVault.write.deposit([
                account.address, // receiver
                atomId, // termId
                defaultCurveId, // curveId
                0n // minShares (set to 0 for now)
            ], {
                value: depositAmount
            });
            // Wait for transaction confirmation
            const receipt = await publicClient.waitForTransactionReceipt({
                hash: txHash
            });
            const explorerUrl = `${publicClient.chain.blockExplorers.default.url}/tx/${txHash}`;
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify({
                            success: true,
                            transactionHash: txHash,
                            explorerUrl: explorerUrl,
                            atomData: atomData,
                            atomId: atomId,
                            depositAmount: depositAmount.toString(),
                            currency: publicClient.chain.nativeCurrency,
                            curveId: defaultCurveId.toString(),
                            receiver: account.address,
                            blockNumber: receipt.blockNumber.toString(),
                            gasUsed: receipt.gasUsed.toString(),
                            status: receipt.status
                        }, null, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: "text",
                        text: `Error depositing atom: ${error instanceof Error ? error.message : String(error)}`
                    }]
            };
        }
    });
}
