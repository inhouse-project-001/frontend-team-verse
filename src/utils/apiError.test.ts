import { describe, expect, it } from 'vitest';
import { getApiError } from './apiError';

describe('getApiError', () => {
  it('reads the standard error body', () => {
    const e = getApiError({ status: 409, data: { code: 'ALREADY_MEMBER', message: 'Nope', details: { a: 'b' } } });
    expect(e).toEqual({ status: 409, code: 'ALREADY_MEMBER', message: 'Nope', details: { a: 'b' } });
  });
  it('maps network failures', () => {
    expect(getApiError({ status: 'FETCH_ERROR', error: 'x' }).code).toBe('NETWORK_ERROR');
  });
  it('falls back for unknown shapes', () => {
    expect(getApiError(undefined).code).toBe('UNKNOWN');
    expect(getApiError({ message: 'boom' }).message).toBe('boom');
  });
});
