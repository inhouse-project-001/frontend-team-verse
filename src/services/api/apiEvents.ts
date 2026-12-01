import { createAction } from '@reduxjs/toolkit';

/** Dispatched by the base query when the backend answers 401 (expired / invalid session). */
export const sessionExpired = createAction('api/sessionExpired');
