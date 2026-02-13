import type { ToastListProps } from "./Toast.types";
import { ToastItem } from "./Toast.Item";

export const ToastList = ({ toasts, onDismiss }: ToastListProps) => (
  <div
    className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none"
    aria-live="polite"
  >
    <div className="flex flex-col gap-2 pointer-events-auto">
      {toasts.map((t) => (
        <ToastItem key={t.id} item={t} onDismiss={onDismiss} />
      ))}
    </div>
  </div>
);
