export class MockHttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string>;
  constructor(status: number, code: string, message: string, details?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
export const httpError = (
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>,
) => new MockHttpError(status, code, message, details);
