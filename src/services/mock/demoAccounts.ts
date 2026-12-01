/**
 * DEV/MOCK ONLY – credentials of the demo accounts offered by the login helper.
 * Only loaded (lazily) when VITE_USE_MOCK_API=true. Password is MOCK_PASSWORD from db/seed.ts.
 */
export const DEMO_ACCOUNTS = [
  { label: 'member', email: 'meera.iyer@company.com', password: 'Password@123' },
  { label: 'admin', email: 'neha.sharma@company.com', password: 'Password@123' },
] as const;
