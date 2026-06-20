/**
 * HMDB Code Mode — registers search + execute tools for full API access.
 *
 * search: In-process catalog query, returns matching endpoints with docs.
 * execute: V8 isolate with api.get/api.post + searchSpec/listCategories.
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createSearchTool } from "@bio-mcp/shared/codemode/search-tool";
import { createExecuteTool } from "@bio-mcp/shared/codemode/execute-tool";
import { hmdbCatalog } from "../spec/catalog";
import { createHmdbApiFetch } from "../lib/api-adapter";

interface CodeModeEnv {
    HMDB_DATA_DO: DurableObjectNamespace;
    CODE_MODE_LOADER: WorkerLoader;
}

/**
 * Register hmdb_search and hmdb_execute tools.
 */
export function registerCodeMode(
    server: McpServer,
    env: CodeModeEnv,
): void {
    const apiFetch = createHmdbApiFetch();

    // Register the search tool (in-process, no isolate)
    const searchTool = createSearchTool({
        prefix: "hmdb",
        catalog: hmdbCatalog,
    });
    searchTool.register(server as unknown as { tool: (...args: unknown[]) => void });

    // Register the execute tool (V8 isolate via DynamicWorkerExecutor)
    const executeTool = createExecuteTool({
        prefix: "hmdb",
        // Verifiable provenance: hmdb_execute results carry a _meta.citation.
        source: { id: "hmdb", name: "Human Metabolome Database (HMDB)", url: "https://hmdb.ca" },
        catalog: hmdbCatalog,
        apiFetch,
        doNamespace: env.HMDB_DATA_DO,
        loader: env.CODE_MODE_LOADER,
    });
    executeTool.register(server as unknown as { tool: (...args: unknown[]) => void });
}
