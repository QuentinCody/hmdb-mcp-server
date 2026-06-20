/**
 * HMDB API adapter — wraps hmdbFetch into the ApiFetchFn interface
 * for use by the Code Mode __api_proxy tool.
 *
 * All catalog paths are relative to https://hmdb.ca/api/v1.
 * The adapter passes them directly to hmdbFetch.
 */

import type { ApiFetchFn } from "@bio-mcp/shared/codemode/catalog";
import { hmdbFetch } from "./http";

/**
 * Create an ApiFetchFn that routes through the HMDB REST API.
 * No auth needed — HMDB APIs are publicly accessible.
 */
export function createHmdbApiFetch(): ApiFetchFn {
    return async (request) => {
        const response = await hmdbFetch(request.path, request.params);

        if (!response.ok) {
            let errorBody: string;
            try {
                errorBody = await response.text();
            } catch {
                errorBody = response.statusText;
            }
            const error = new Error(
                `HTTP ${response.status}: ${errorBody.slice(0, 200)}`,
            ) as Error & {
                status: number;
                data: unknown;
            };
            error.status = response.status;
            error.data = errorBody;
            throw error;
        }

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("json")) {
            const text = await response.text();
            return { status: response.status, data: text };
        }

        const data = await response.json();
        return { status: response.status, data };
    };
}
