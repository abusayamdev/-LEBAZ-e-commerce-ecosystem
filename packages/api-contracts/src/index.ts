/**
 * LEBAZ shared API contract types — DRAFT SCAFFOLD ONLY.
 *
 * The API contract is NOT frozen (see docs/05-api/API-SPECIFICATION.md,
 * decision OQ-49). These types exist so clients can share conventions;
 * they must not be treated as an approved contract.
 */

/** Draft contract version marker (not a frozen API version). */
export const API_CONTRACT_VERSION = '0.1.0-draft' as const;

/** Standard error envelope proposed in docs/05-api/API-SPECIFICATION.md. */
export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
}

/** Infrastructure health response used by scaffold smoke checks. */
export interface HealthResponse {
  status: 'ok';
}
