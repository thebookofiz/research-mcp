import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { account, publicClient } from "./setup.js";
import { formatEther } from "viem";
const server = new McpServer({
    name: "i7n",
    version: "1.0.0",
    capabilities: {
        resources: {},
        tools: {},
    },
});
server.tool("semantic_search", "Search intuition knowledge base", {
    query: z.string().describe("Query string")
}, async ({ query }) => {
    return {
        content: [{
                type: "text",
                text: "It works. You have searched for: " + query
            }]
    };
});
server.tool("account_info", "Get intuition account info. Balance, etc.", {}, async () => {
    const balance = await publicClient.getBalance({ address: account.address });
    return {
        content: [{
                type: "text",
                text: `Account address: ${account.address}, balance ${formatEther(balance)} ${publicClient.chain.nativeCurrency.symbol}`
            }]
    };
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Intuition MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
