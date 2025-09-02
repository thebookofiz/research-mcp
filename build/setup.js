import { getContract, createNonceManager, createPublicClient, createWalletClient, defineChain, http, getAddress } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { jsonRpc } from "viem/nonce";
import { abi } from "./Multivault.abi.js";
const rpcUrl = process.env.RPC_URL || "https://testnet.rpc.intuition.systems/http";
const contractAddress = getAddress(process.env.CONTRACT_ADDRESS || "0x5a0A023F08dF301DCCE96166F4185Ec77DF6a87a");
const privateKey = process.env.PRIVATE_KEY;
const chain = defineChain({
    id: 13579,
    name: 'Intuition sepolia',
    nativeCurrency: {
        decimals: 18,
        name: 'Test Trust',
        symbol: 'tTRUST',
    },
    rpcUrls: {
        default: { http: [rpcUrl] },
    },
    contracts: {
        multicall3: {
            address: '0x66bf587EdFbd5408121bDb125a1B6F9b830F64AD',
        },
    },
});
export const publicClient = createPublicClient({
    chain,
    transport: http(rpcUrl),
});
const nonceManager = createNonceManager({
    source: jsonRpc()
});
export const account = privateKey ? privateKeyToAccount(privateKey, { nonceManager }) : null;
export const walletClient = privateKey ? createWalletClient({
    account: account,
    chain,
    transport: http(rpcUrl),
}) : null;
export const multiVault = getContract({
    address: contractAddress,
    abi,
    client: walletClient ? { public: publicClient, wallet: walletClient } : { public: publicClient }
});
