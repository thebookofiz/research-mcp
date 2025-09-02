import { formatEther } from "viem";
import { multiVault } from "../setup.js";
export function registerGeneralConfigTool(server) {
    server.tool("general_config", "Get general configuration parameters from the Multivault smart contract. Returns administrative settings, fee structures, bonding parameters, deposit minimums, and system constraints like max atom data length and decimal precision.", {}, async () => {
        try {
            const config = await multiVault.read.getGeneralConfig();
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify({
                            admin: config.admin,
                            protocolMultisig: config.protocolMultisig,
                            feeDenominator: config.feeDenominator.toString(),
                            trustBonding: config.trustBonding,
                            minDeposit: formatEther(config.minDeposit),
                            minShare: formatEther(config.minShare),
                            atomDataMaxLength: config.atomDataMaxLength.toString(),
                            decimalPrecision: config.decimalPrecision.toString(),
                        }, null, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: "text",
                        text: `Error fetching general config: ${error}`
                    }]
            };
        }
    });
}
