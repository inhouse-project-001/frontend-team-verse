import { combineReducers } from '@reduxjs/toolkit';
import { baseApi } from '@/services/api/baseApi';
import { authReducer } from '@/features/auth/authSlice';
import { uiReducer } from '@/features/ui/uiSlice';

/**
 * Global state:
 *  - api  → RTK Query cache (ALL server data)
 *  - auth → session / current user
 *  - ui   → toasts
 * Component-local UI state stays in useState; form state in React Hook Form.
 */
export const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
