import { formatEther } from "viem";
import { multiVault } from "../setup.js";
export function registerProtocolInfoTool(server) {
    server.tool("protocol_info", "Get all possible configuration info from the Multivault contract using parallel calls", {}, async () => {
        try {
            // Use Promise.all to make parallel calls (multicall contract has issues on this chain)
            const [
            // Constants
            burnAddress, controllerRole, counterSalt, defaultAdminRole, maxBatchSize, migratorRole, oneShare, 
            // Config functions
            getGeneralConfig, getAtomConfig, getBondingCurveConfig, getTripleConfig, getVaultFees, getWalletConfig, 
            // Single value functions
            currentEpoch, getAtomCost, getAtomCreationCost, getAtomWarden, getDefaultCurveId, getTripleCost, paused, totalTermsCreated] = await Promise.all([
                // Constants
                multiVault.read.BURN_ADDRESS().catch(() => null),
                multiVault.read.CONTROLLER_ROLE().catch(() => null),
                multiVault.read.COUNTER_SALT().catch(() => null),
                multiVault.read.DEFAULT_ADMIN_ROLE().catch(() => null),
                multiVault.read.MAX_BATCH_SIZE().catch(() => null),
                multiVault.read.MIGRATOR_ROLE().catch(() => null),
                multiVault.read.ONE_SHARE().catch(() => null),
                // Config functions  
                multiVault.read.getGeneralConfig().catch(() => null),
                multiVault.read.getAtomConfig().catch(() => null),
                multiVault.read.getBondingCurveConfig().catch(() => null),
                multiVault.read.getTripleConfig().catch(() => null),
                multiVault.read.getVaultFees().catch(() => null),
                multiVault.read.getWalletConfig().catch(() => null),
                // Single value functions
                multiVault.read.currentEpoch().catch(() => null),
                multiVault.read.getAtomCost().catch(() => null),
                multiVault.read.getAtomCreationCost().catch(() => null),
                multiVault.read.getAtomWarden().catch(() => null),
                multiVault.read.getDefaultCurveId().catch(() => null),
                multiVault.read.getTripleCost().catch(() => null),
                multiVault.read.paused().catch(() => null),
                multiVault.read.totalTermsCreated().catch(() => null),
            ]);
            const config = {
                constants: {
                    BURN_ADDRESS: burnAddress || 'Error',
                    CONTROLLER_ROLE: controllerRole || 'Error',
                    COUNTER_SALT: counterSalt || 'Error',
                    DEFAULT_ADMIN_ROLE: defaultAdminRole || 'Error',
                    MAX_BATCH_SIZE: maxBatchSize?.toString() || 'Error',
                    MIGRATOR_ROLE: migratorRole || 'Error',
                    ONE_SHARE: oneShare ? formatEther(oneShare) : 'Error',
                },
                generalConfig: getGeneralConfig ? {
                    admin: getGeneralConfig.admin,
                    protocolMultisig: getGeneralConfig.protocolMultisig,
                    feeDenominator: getGeneralConfig.feeDenominator?.toString(),
                    trustBonding: getGeneralConfig.trustBonding,
                    minDeposit: formatEther(getGeneralConfig.minDeposit),
                    minShare: formatEther(getGeneralConfig.minShare),
                    atomDataMaxLength: getGeneralConfig.atomDataMaxLength?.toString(),
                    decimalPrecision: getGeneralConfig.decimalPrecision?.toString(),
                } : 'Error',
                atomConfig: getAtomConfig ? {
                    atomCreationProtocolFee: formatEther(getAtomConfig.atomCreationProtocolFee),
                    atomWalletDepositFee: formatEther(getAtomConfig.atomWalletDepositFee),
                } : 'Error',
                tripleConfig: getTripleConfig ? {
                    tripleCreationProtocolFee: formatEther(getTripleConfig.tripleCreationProtocolFee),
                    totalAtomDepositsOnTripleCreation: formatEther(getTripleConfig.totalAtomDepositsOnTripleCreation),
                    atomDepositFractionForTriple: getTripleConfig.atomDepositFractionForTriple?.toString(),
                } : 'Error',
                bondingCurveConfig: getBondingCurveConfig ? {
                    registry: getBondingCurveConfig.registry,
                    defaultCurveId: getBondingCurveConfig.defaultCurveId?.toString(),
                } : 'Error',
                vaultFees: getVaultFees ? {
                    entryFee: getVaultFees.entryFee?.toString(),
                    exitFee: getVaultFees.exitFee?.toString(),
                    protocolFee: getVaultFees.protocolFee?.toString(),
                } : 'Error',
                walletConfig: getWalletConfig ? {
                    permit2: getWalletConfig.permit2,
                    entryPoint: getWalletConfig.entryPoint,
                    atomWarden: getWalletConfig.atomWarden,
                    atomWalletBeacon: getWalletConfig.atomWalletBeacon,
                    atomWalletFactory: getWalletConfig.atomWalletFactory,
                } : 'Error',
                costs: {
                    atomCost: getAtomCost ? formatEther(getAtomCost) : 'Error',
                    atomCreationCost: getAtomCreationCost ? formatEther(getAtomCreationCost) : 'Error',
                    tripleCost: getTripleCost ? formatEther(getTripleCost) : 'Error',
                },
                systemInfo: {
                    currentEpoch: currentEpoch ? currentEpoch?.toString() : 'Error',
                    atomWarden: getAtomWarden || 'Error',
                    defaultCurveId: getDefaultCurveId ? getDefaultCurveId?.toString() : 'Error',
                    paused: paused !== null ? paused : 'Error',
                    totalTermsCreated: totalTermsCreated ? totalTermsCreated?.toString() : 'Error',
                }
            };
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify(config, null, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: "text",
                        text: `Error fetching all config: ${error}`
                    }]
            };
        }
    });
}
