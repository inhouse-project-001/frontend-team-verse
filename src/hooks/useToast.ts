import { useMemo } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { addToast } from '@/features/ui/uiSlice';

export const useToast = () => {
  const dispatch = useAppDispatch();
  return useMemo(
    () => ({
      success: (title: string, message?: string) => dispatch(addToast({ kind: 'success', title, message })),
      error: (title: string, message?: string) => dispatch(addToast({ kind: 'error', title, message })),
      info: (title: string, message?: string) => dispatch(addToast({ kind: 'info', title, message })),
    }),
    [dispatch],
  );
};
