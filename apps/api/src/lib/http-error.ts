/** Standard API error envelope (see docs/05-api/API-SPECIFICATION.md §1). */
export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
}

/** Operational HTTP error carrying an HTTP status + machine code. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorEnvelope(requestId: string, code: string, message: string): ApiErrorEnvelope {
  return { error: { code, message, requestId } };
}
