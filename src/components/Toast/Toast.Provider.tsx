import {
  type ReactNode,
  useState,
  useCallback,
  useContext,
  createContext,
} from "react";
import type { ToastItem, ToastType, ToastContextValue } from "./Toast.types";
import { ToastList } from "./Toast.List";

const AUTO_DISMISS_MS = 4500;

let id = 0;
const nextId = () => `toast-${++id}`;

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, message: string) => {
      const item: ToastItem = { id: nextId(), type, message };
      setToasts((prev) => [...prev, item]);
      setTimeout(() => removeToast(item.id), AUTO_DISMISS_MS);
    },
    [removeToast],
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastList toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
};
