'use client';

import { useState, useCallback } from 'react';

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
}

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 5000;

export function useToast() {
  const [state, setState] = useState<ToastState>({ toasts: [] });

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = { ...toast, id };

    setState(prev => ({
      toasts: [newToast, ...prev.toasts].slice(0, TOAST_LIMIT),
    }));

    if (toast.duration !== 0) {
      setTimeout(() => {
        setState(prev => ({
          toasts: prev.toasts.filter(t => t.id !== id),
        }));
      }, toast.duration || TOAST_REMOVE_DELAY);
    }

    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setState(prev => ({
      toasts: prev.toasts.filter(t => t.id !== id),
    }));
  }, []);

  const dismiss = useCallback((id?: string) => {
    if (id) {
      removeToast(id);
    } else {
      setState({ toasts: [] });
    }
  }, [removeToast]);

  const toast = useCallback(
    (props: Omit<Toast, 'id'>) => {
      return addToast(props);
    },
    [addToast]
  );

  return {
    ...state,
    toast,
    dismiss,
    removeToast,
  };
}

export const toast = {
  success: (title: string, description?: string) =>
    useToast().toast({ title, description, variant: 'success' }),
  error: (title: string, description?: string) =>
    useToast().toast({ title, description, variant: 'destructive' }),
  info: (title: string, description?: string) =>
    useToast().toast({ title, description, variant: 'default' }),
};