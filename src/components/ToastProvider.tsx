import React, { createContext, useCallback, useContext } from 'react';
import toast from 'react-hot-toast';

export type ToastTone = 'info' | 'success' | 'error';

interface ToastCtx {
  pushToast: (message: string, tone?: ToastTone) => void;
}

export function showToast(message: string, tone: ToastTone = 'info') {
  if (tone === 'success') {
    toast.success(message, { duration: 4000 });
  } else if (tone === 'error') {
    toast.error(message, { duration: 6000 });
  } else {
    toast(message, { duration: 4000 });
  }
}

const Ctx = createContext<ToastCtx>({ pushToast: showToast });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const pushToast = useCallback((message: string, tone: ToastTone = 'info') => {
    showToast(message, tone);
  }, []);

  return <Ctx.Provider value={{ pushToast }}>{children}</Ctx.Provider>;
}

export function useToast() {
  return useContext(Ctx);
}
