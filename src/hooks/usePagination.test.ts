import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePagination } from './usePagination';

describe('usePagination', () => {
  const items = Array.from({ length: 10 }, (_, i) => i + 1);
  it('slices pages and reports the page count', () => {
    const { result } = renderHook(() => usePagination(items, 4));
    expect(result.current.pageCount).toBe(3);
    expect(result.current.pageItems).toEqual([1, 2, 3, 4]);
    act(() => result.current.setPage(3));
    expect(result.current.pageItems).toEqual([9, 10]);
  });
  it('clamps the page when the list shrinks', () => {
    const { result, rerender } = renderHook(({ list }) => usePagination(list, 4), { initialProps: { list: items } });
    act(() => result.current.setPage(3));
    rerender({ list: [1, 2] });
    expect(result.current.page).toBe(1);
  });
});
