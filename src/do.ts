/**
 * HmdbDataDO — Durable Object for staging large HMDB responses.
 *
 * Extends RestStagingDO with metabolite, concentration, spectra, and disease
 * schema hints for optimized SQLite staging.
 */

import { RestStagingDO } from "@bio-mcp/shared/staging/rest-staging-do";
import type { SchemaHints } from "@bio-mcp/shared/staging/schema-inference";

export class HmdbDataDO extends RestStagingDO {
    protected getSchemaHints(data: unknown): SchemaHints | undefined {
        if (!data || typeof data !== "object") return undefined;

        const obj = data as Record<string, unknown>;

        // Metabolite search results (array of metabolites)
        if (Array.isArray(obj.results) || Array.isArray(obj.metabolites)) {
            const arr = (obj.results || obj.metabolites) as unknown[];
            if (arr.length > 0) {
                const sample = arr[0] as Record<string, unknown>;
                // Check if items look like metabolites (have accession or hmdb_id)
                if (sample.accession || sample.hmdb_id) {
                    return {
                        tableName: "metabolites",
                        indexes: [
                            "accession",
                            "name",
                            "chemical_formula",
                            "hmdb_id",
                            "cas_registry_number",
                            "state",
                        ],
                    };
                }
            }
        }

        // Single metabolite detail (has accession at top level)
        if (obj.accession && typeof obj.accession === "string" && obj.name) {
            return {
                tableName: "metabolite",
                indexes: [
                    "accession",
                    "name",
                    "chemical_formula",
                    "cas_registry_number",
                    "state",
                ],
                flatten: { taxonomy: 1, ontology: 1 },
            };
        }

        // Normal/abnormal concentration arrays
        if (Array.isArray(obj.normal_concentrations)) {
            return {
                tableName: "normal_concentrations",
                indexes: [
                    "biospecimen",
                    "concentration_value",
                    "concentration_units",
                    "subject_age",
                    "subject_sex",
                    "subject_condition",
                ],
            };
        }

        if (Array.isArray(obj.abnormal_concentrations)) {
            return {
                tableName: "abnormal_concentrations",
                indexes: [
                    "biospecimen",
                    "concentration_value",
                    "concentration_units",
                    "patient_age",
                    "patient_sex",
                    "patient_information",
                ],
            };
        }

        // Associated disorders
        if (Array.isArray(obj.associated_disorders) || Array.isArray(obj.diseases)) {
            return {
                tableName: "disorders",
                indexes: ["name", "omim_id", "icd10_id"],
            };
        }

        // Associated pathways
        if (Array.isArray(obj.associated_pathways) || Array.isArray(obj.pathways)) {
            return {
                tableName: "pathways",
                indexes: ["name", "smpdb_id", "kegg_map_id"],
            };
        }

        // Spectra results
        if (Array.isArray(obj.spectra)) {
            return {
                tableName: "spectra",
                indexes: ["spectrum_type", "instrument_type", "ionization_mode"],
            };
        }

        // MS search results
        if (Array.isArray(obj.ms_search_results) || Array.isArray(obj.results)) {
            const arr = (obj.ms_search_results || obj.results) as unknown[];
            if (arr.length > 0) {
                const sample = arr[0] as Record<string, unknown>;
                if (sample.database_id || sample.query_mass || sample.compound_id) {
                    return {
                        tableName: "ms_results",
                        indexes: [
                            "database_id",
                            "compound_name",
                            "adduct",
                            "monoisotopic_mass",
                        ],
                    };
                }
            }
        }

        // Biological properties
        if (obj.biological_properties && typeof obj.biological_properties === "object") {
            return {
                tableName: "biological_properties",
                indexes: ["biospecimen_locations", "tissue_locations"],
                flatten: { pathways: 1, enzymes: 1 },
            };
        }

        // Chemical taxonomy
        if (obj.taxonomy || obj.chemical_taxonomy) {
            const tax = (obj.taxonomy || obj.chemical_taxonomy) as Record<string, unknown>;
            if (tax.kingdom || tax.super_class || tax.direct_parent) {
                return {
                    tableName: "taxonomy",
                    indexes: ["kingdom", "super_class", "class", "sub_class", "direct_parent"],
                };
            }
        }

        // Protein/enzyme detail
        if (obj.protein_type || obj.gene_name || obj.uniprot_id) {
            return {
                tableName: "protein",
                indexes: ["gene_name", "uniprot_id", "protein_type"],
            };
        }

        // Disease detail
        if (obj.disease_name || (obj.name && obj.omim_id)) {
            return {
                tableName: "disease",
                indexes: ["name", "omim_id"],
            };
        }

        // References
        if (Array.isArray(obj.references) || Array.isArray(obj.citations)) {
            return {
                tableName: "references",
                indexes: ["pubmed_id", "title", "journal"],
            };
        }

        // Disease list
        if (Array.isArray(obj.diseases)) {
            return {
                tableName: "diseases",
                indexes: ["name", "omim_id"],
            };
        }

        return undefined;
    }
}
