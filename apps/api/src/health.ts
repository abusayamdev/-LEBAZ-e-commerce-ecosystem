/**
 * Local mirror of the draft HealthResponse shape.
 * The shared contract package (packages/api-contracts) is intentionally
 * not consumed yet: the API contract is NOT frozen (OQ-49), so coupling
 * this scaffold to it would be premature. Revisit at contract freeze.
 */
export interface HealthResponse {
  status: 'ok';
}

/** Infrastructure health payload (scaffold smoke check only — no business logic). */
export function getHealth(): HealthResponse {
  return { status: 'ok' };
}
