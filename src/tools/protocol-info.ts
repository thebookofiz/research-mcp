import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { formatEther } from "viem";
import { publicClient, multiVault } from "../setup.js";
import { abi } from "../Multivault.abi.js";

export function registerProtocolInfoTool(server: McpServer) {
  server.tool(
    "protocol_info",
    "Get all possible configuration info from the Multivault contract using parallel calls",
    {},
    async () => {
      try {
        // Use Promise.all to make parallel calls (multicall contract has issues on this chain)
        const [
          // Constants
          burnAddress, controllerRole, counterSalt, defaultAdminRole, maxBatchSize, migratorRole, oneShare,
          // Config functions
          getGeneralConfig, getAtomConfig, getBondingCurveConfig, getTripleConfig, getVaultFees, getWalletConfig,
          // Single value functions
          currentEpoch, getAtomCost, getAtomCreationCost, getAtomWarden, getDefaultCurveId, getTripleCost,
          paused, totalTermsCreated
        ] = await Promise.all([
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
            ONE_SHARE: oneShare ? formatEther(oneShare as bigint) : 'Error',
          },
          
          generalConfig: getGeneralConfig ? {
            admin: (getGeneralConfig as any).admin,
            protocolMultisig: (getGeneralConfig as any).protocolMultisig,
            feeDenominator: (getGeneralConfig as any).feeDenominator?.toString(),
            trustBonding: (getGeneralConfig as any).trustBonding,
            minDeposit: formatEther((getGeneralConfig as any).minDeposit),
            minShare: formatEther((getGeneralConfig as any).minShare),
            atomDataMaxLength: (getGeneralConfig as any).atomDataMaxLength?.toString(),
            decimalPrecision: (getGeneralConfig as any).decimalPrecision?.toString(),
          } : 'Error',

          atomConfig: getAtomConfig ? {
            atomCreationProtocolFee: formatEther((getAtomConfig as any).atomCreationProtocolFee),
            atomWalletDepositFee: formatEther((getAtomConfig as any).atomWalletDepositFee),
          } : 'Error',

          tripleConfig: getTripleConfig ? {
            tripleCreationProtocolFee: formatEther((getTripleConfig as any).tripleCreationProtocolFee),
            totalAtomDepositsOnTripleCreation: formatEther((getTripleConfig as any).totalAtomDepositsOnTripleCreation),
            atomDepositFractionForTriple: (getTripleConfig as any).atomDepositFractionForTriple?.toString(),
          } : 'Error',

          bondingCurveConfig: getBondingCurveConfig ? {
            registry: (getBondingCurveConfig as any).registry,
            defaultCurveId: (getBondingCurveConfig as any).defaultCurveId?.toString(),
          } : 'Error',

          vaultFees: getVaultFees ? {
            entryFee: (getVaultFees as any).entryFee?.toString(),
            exitFee: (getVaultFees as any).exitFee?.toString(),
            protocolFee: (getVaultFees as any).protocolFee?.toString(),
          } : 'Error',

          walletConfig: getWalletConfig ? {
            permit2: (getWalletConfig as any).permit2,
            entryPoint: (getWalletConfig as any).entryPoint,
            atomWarden: (getWalletConfig as any).atomWarden,
            atomWalletBeacon: (getWalletConfig as any).atomWalletBeacon,
            atomWalletFactory: (getWalletConfig as any).atomWalletFactory,
          } : 'Error',

          costs: {
            atomCost: getAtomCost ? formatEther(getAtomCost as bigint) : 'Error',
            atomCreationCost: getAtomCreationCost ? formatEther(getAtomCreationCost as bigint) : 'Error',
            tripleCost: getTripleCost ? formatEther(getTripleCost as bigint) : 'Error',
          },

          systemInfo: {
            currentEpoch: currentEpoch ? (currentEpoch as bigint)?.toString() : 'Error',
            atomWarden: getAtomWarden || 'Error',
            defaultCurveId: getDefaultCurveId ? (getDefaultCurveId as bigint)?.toString() : 'Error',
            paused: paused !== null ? paused : 'Error',
            totalTermsCreated: totalTermsCreated ? (totalTermsCreated as bigint)?.toString() : 'Error',
          }
        };

        return {
          content: [{
            type: "text",
            text: JSON.stringify(config, null, 2)
          }]
        }
      } catch (error) {
        return {
          content: [{
            type: "text",
            text: `Error fetching all config: ${error}`
          }]
        }
      }
    }
  );
}