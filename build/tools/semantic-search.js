import { z } from "zod";
export function registerSemanticSearchTool(server) {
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
}
