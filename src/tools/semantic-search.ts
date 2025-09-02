import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerSemanticSearchTool(server: McpServer) {
  server.tool(
    "semantic_search",
    "Search the Intuition protocol knowledge base for information about concepts, entities, relationships, and protocol functionality. Returns relevant results matching the search query.",
    {
      query: z.string().describe("Search query to find information in the Intuition knowledge base (e.g., 'ethereum', 'bonding curves', 'atom creation')")
    },
    async ({ query }) => {
      return {
        content: [{
          type: "text",
          text: "It works. You have searched for: " + query
        }]
      }
    }
  );
}