/**
 * HMDB REST API HTTP client.
 *
 * Wraps restFetch with HMDB-specific defaults: base URL, JSON accept header,
 * retry on 429/5xx, and a reasonable timeout.
 */

import { restFetch, type RestFetchOptions } from "@bio-mcp/shared/http/rest-fetch";

const HMDB_BASE = "https://hmdb.ca/api/v1";

export interface HmdbFetchOptions extends Omit<RestFetchOptions, "retryOn"> {
    /** Override base URL */
    baseUrl?: string;
}

/**
 * Fetch from the HMDB REST API with built-in retry and rate-limit handling.
 */
export async function hmdbFetch(
    path: string,
    params?: Record<string, unknown>,
    opts?: HmdbFetchOptions,
): Promise<Response> {
    const baseUrl = opts?.baseUrl ?? HMDB_BASE;
    const headers: Record<string, string> = {
        Accept: "application/json",
        ...(opts?.headers ?? {}),
    };

    return restFetch(baseUrl, path, params, {
        ...opts,
        headers,
        retryOn: [429, 500, 502, 503],
        retries: opts?.retries ?? 3,
        timeout: opts?.timeout ?? 30_000,
        userAgent:
            "hmdb-mcp-server/1.0 (bio-mcp; https://github.com/QuentinCody/hmdb-mcp-server)",
    });
}
