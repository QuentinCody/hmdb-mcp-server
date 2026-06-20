/**
 * HMDB REST API catalog — hand-built from https://hmdb.ca/about#cite
 *
 * Covers ~15 endpoints across 5 categories: metabolites, diseases,
 * proteins, spectra, and search.
 *
 * Key notes:
 * - HMDB IDs follow the format HMDB followed by 7 digits (e.g. HMDB0000001).
 *   Older entries may use 5 digits — always zero-pad to 7.
 * - ~220,000 metabolites: endogenous, food-derived, microbial, drug metabolites,
 *   toxins/pollutants.
 * - Metabolite entries can be VERY large (>100KB) — will auto-stage.
 * - Normal/abnormal concentrations are clinically valuable for interpreting
 *   biofluid levels. Units vary by biofluid (uM, mg/dL, nmol/mmol creatinine, etc.).
 * - Associated disorders link metabolites to diseases via ICD-10 and OMIM identifiers.
 * - Chemical taxonomy follows the ClassyFire classification system:
 *   Kingdom > Super Class > Class > Sub Class > Direct Parent.
 * - Spectra include MS (mass spectrometry) and NMR data with instrument metadata.
 * - MS search accepts mass values with tolerance and ionization mode (positive/negative).
 */

import type { ApiCatalog } from "@bio-mcp/shared/codemode/catalog";

export const hmdbCatalog: ApiCatalog = {
    name: "HMDB REST API",
    baseUrl: "https://hmdb.ca/api/v1",
    version: "1.0",
    auth: "none",
    endpointCount: 15,
    notes:
        "- HMDB (Human Metabolome Database) is the most comprehensive human metabolite database\n" +
        "- HMDB IDs: 'HMDB' followed by 7 digits (e.g. HMDB0000001). Always zero-pad to 7 digits.\n" +
        "- ~220,000 metabolites: endogenous, food-derived, microbial, drug metabolites, toxins/pollutants\n" +
        "- No authentication required — all endpoints are publicly accessible\n" +
        "- Metabolite detail responses can exceed 100KB and will be auto-staged for SQL querying\n" +
        "- Normal/abnormal concentrations: critical for clinical interpretation of biofluid metabolite levels\n" +
        "  Units vary by biofluid (uM for blood/CSF, mg/dL, nmol/mmol creatinine for urine, etc.)\n" +
        "- Chemical taxonomy uses ClassyFire: Kingdom > Super Class > Class > Sub Class > Direct Parent\n" +
        "- Associated disorders include ICD-10 codes and OMIM identifiers\n" +
        "- Spectra: MS (mass spectrometry) and NMR metadata; MS search supports mass-based lookup\n" +
        "- For mass spec search, always specify ionization mode (positive or negative)\n" +
        "- Biological properties include tissue locations, biofluid locations, pathways, and enzymes\n" +
        "- Prefer .json suffix endpoints for structured data",
    endpoints: [
        // === Metabolite Lookup ===
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}.json",
            summary:
                "Get full metabolite record by HMDB ID. Returns chemical data, taxonomy, " +
                "description, biological properties, and identifiers. Can be very large (>100KB).",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description:
                        "HMDB accession ID (e.g. HMDB0000001). Always use 7-digit zero-padded format.",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/chemical_taxonomy.json",
            summary:
                "Get ClassyFire chemical taxonomy/classification for a metabolite. " +
                "Returns kingdom, super_class, class, sub_class, direct_parent, and alternative_parents.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/biological_properties.json",
            summary:
                "Get biological properties: tissue locations, biofluid locations, " +
                "cellular locations, pathways (SMPDB/KEGG), and associated enzymes/transporters.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/normal_concentrations.json",
            summary:
                "Get reference concentration ranges for a metabolite across biofluids " +
                "(blood, urine, CSF, saliva, etc.). Includes subject demographics " +
                "(age, sex, condition) and literature references. Essential for clinical interpretation.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/abnormal_concentrations.json",
            summary:
                "Get disease-associated abnormal concentration values for a metabolite. " +
                "Shows how levels change in specific conditions (elevated/reduced). " +
                "Includes patient demographics and associated disease information.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/associated_disorders.json",
            summary:
                "Get disease associations for a metabolite. Returns disorder names, " +
                "OMIM IDs, ICD-10 codes, and PubMed references linking the metabolite to each disease.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/associated_pathways.json",
            summary:
                "Get metabolic pathway associations. Returns pathway names, SMPDB IDs, " +
                "and KEGG map IDs for pathways involving this metabolite.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/references.json",
            summary:
                "Get literature references (PubMed citations) for a metabolite. " +
                "Includes PubMed IDs, titles, authors, journal, and year.",
            category: "metabolites",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/{hmdb_id}/spectra.json",
            summary:
                "Get spectra metadata for a metabolite. Returns MS (mass spectrometry) " +
                "and NMR spectrum records with instrument type, ionization mode, and spectrum IDs.",
            category: "spectra",
            pathParams: [
                {
                    name: "hmdb_id",
                    type: "string",
                    required: true,
                    description: "HMDB accession ID (e.g. HMDB0000001)",
                },
            ],
        },
        {
            method: "GET",
            path: "/metabolites/search.json",
            summary:
                "Full-text search for metabolites by name, synonym, description, or identifier. " +
                "Returns matching metabolite records with accession, name, formula, and basic properties.",
            category: "search",
            queryParams: [
                {
                    name: "query",
                    type: "string",
                    required: true,
                    description:
                        "Search query text (metabolite name, synonym, or keyword, e.g. 'glucose', 'serotonin', 'tryptophan')",
                },
            ],
        },

        // === Diseases ===
        {
            method: "GET",
            path: "/diseases/{disease_id}.json",
            summary:
                "Get disease detail by HMDB disease ID. Returns disease name, description, " +
                "OMIM ID, and associated metabolites with their concentration changes.",
            category: "diseases",
            pathParams: [
                {
                    name: "disease_id",
                    type: "string",
                    required: true,
                    description: "HMDB disease identifier",
                },
            ],
        },
        {
            method: "GET",
            path: "/diseases.json",
            summary:
                "List all diseases in HMDB with their IDs and names. " +
                "Useful for browsing available disease-metabolite associations.",
            category: "diseases",
        },

        // === Proteins ===
        {
            method: "GET",
            path: "/proteins/{protein_id}.json",
            summary:
                "Get protein/enzyme detail by HMDB protein ID. Returns gene name, " +
                "UniProt ID, protein type, subcellular location, and associated metabolites.",
            category: "proteins",
            pathParams: [
                {
                    name: "protein_id",
                    type: "string",
                    required: true,
                    description: "HMDB protein identifier",
                },
            ],
        },

        // === Spectra Search ===
        {
            method: "GET",
            path: "/spectra/ms/search.json",
            summary:
                "Search for metabolites by mass spectrometry data. Matches query masses " +
                "against HMDB's MS spectral database within a specified mass tolerance. " +
                "Returns matching metabolites with their HMDB IDs, adduct types, and scores.",
            category: "spectra",
            queryParams: [
                {
                    name: "query_masses",
                    type: "string",
                    required: true,
                    description:
                        "Query mass value(s) in Da, comma-separated for multiple (e.g. '175.0495' or '175.0495,234.0567')",
                },
                {
                    name: "tolerance",
                    type: "string",
                    required: false,
                    description:
                        "Mass tolerance in Da or ppm (e.g. '0.05' for 0.05 Da, or '5ppm'). Default: 0.05 Da",
                },
                {
                    name: "mode",
                    type: "string",
                    required: false,
                    description: "Ionization mode: 'positive' or 'negative'. Default: positive",
                    enum: ["positive", "negative"],
                },
            ],
        },
        {
            method: "GET",
            path: "/spectra/nmr_one_d/search.json",
            summary:
                "Search for metabolites by 1D NMR spectral peaks. " +
                "Returns matching metabolites based on NMR chemical shift data.",
            category: "spectra",
            queryParams: [
                {
                    name: "peaks",
                    type: "string",
                    required: true,
                    description:
                        "NMR peak positions in ppm, comma-separated (e.g. '3.56,1.33,4.12')",
                },
                {
                    name: "tolerance",
                    type: "string",
                    required: false,
                    description: "Peak matching tolerance in ppm (e.g. '0.02'). Default: 0.02",
                },
            ],
        },
    ],
};
