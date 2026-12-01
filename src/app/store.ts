import { configureStore } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { baseApi } from '@/services/api/baseApi';
import { sessionExpired } from '@/services/api/apiEvents';
import { apiConfig } from '@/services/api/apiConfig';
import { writeMockToken } from '@/features/auth/mockSessionStorage';
import { rootReducer } from './rootReducer';
import type { RootState } from './rootReducer';

/** When the session ends (401) drop every cached response so no data leaks to the next user. */
const resetCacheOnSessionEnd: Middleware = (api) => (next) => (action) => {
  const result = next(action);
  if (sessionExpired.match(action)) api.dispatch(baseApi.util.resetApiState());
  return result;
};

export const setupStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as RootState | undefined,
    middleware: (getDefault) => getDefault().concat(baseApi.middleware, resetCacheOnSessionEnd),
  });

export const store = setupStore();
setupListeners(store.dispatch);

if (apiConfig.useMock) {
  let last: string | null = store.getState().auth.accessToken;
  store.subscribe(() => {
    const token = store.getState().auth.accessToken;
    if (token !== last) {
      last = token;
      writeMockToken(token);
    }
  });
}

export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
export type { RootState };
