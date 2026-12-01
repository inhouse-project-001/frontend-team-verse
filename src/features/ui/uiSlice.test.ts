import { describe, expect, it } from 'vitest';
import { addToast, dismissToast, uiReducer } from './uiSlice';

describe('uiSlice', () => {
  it('queues, caps and dismisses toasts', () => {
    let state = uiReducer(undefined, { type: 'init' });
    for (let i = 0; i < 6; i += 1) state = uiReducer(state, addToast({ kind: 'info', title: `t${i}` }));
    expect(state.toasts).toHaveLength(4);
    expect(state.toasts[0].title).toBe('t2');
    state = uiReducer(state, dismissToast(state.toasts[0].id));
    expect(state.toasts).toHaveLength(3);
  });
});
