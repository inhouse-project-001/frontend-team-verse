import type { ApiErrorBody } from '@/types/api';

export interface NormalizedError {
  status: number | string;
  code: string;
  message: string;
  details?: Record<string, string>;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Converts RTK Query / fetch / serialized errors into one predictable shape. */
export const getApiError = (error: unknown): NormalizedError => {
  if (isRecord(error)) {
    const status = (error.status as number | string | undefined) ?? 'UNKNOWN';
    const data = error.data;
    if (isRecord(data) && typeof data.code === 'string') {
      const body = data as unknown as ApiErrorBody;
      return { status, code: body.code, message: body.message, details: body.details };
    }
    if (status === 'FETCH_ERROR') {
      return {
        status,
        code: 'NETWORK_ERROR',
        message: 'Cannot reach the server. Check your connection.',
      };
    }
    if (typeof error.message === 'string') {
      return { status, code: 'UNKNOWN', message: error.message };
    }
  }
  return { status: 'UNKNOWN', code: 'UNKNOWN', message: 'Something went wrong. Please try again.' };
};
