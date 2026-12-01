/** Central runtime configuration (all values come from Vite env variables). */
const env: ImportMetaEnv = import.meta.env ?? ({} as ImportMetaEnv);

export const apiConfig = {
  baseUrl: env.VITE_API_BASE_URL ?? '/api/v1',
  /**
   * true → requests are answered by src/services/mock; false → real FastAPI backend.
   * Defaults to TRUE while the backend does not exist yet – set VITE_USE_MOCK_API=false to use the real API.
   */
  useMock: (env.VITE_USE_MOCK_API ?? 'true') === 'true',
  mockLatencyMs: Number(env.VITE_MOCK_LATENCY_MS ?? 350),
} as const;
