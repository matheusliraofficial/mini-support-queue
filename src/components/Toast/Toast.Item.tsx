import type { ToastItemProps } from "./Toast.types";

export const ToastItem = ({ item, onDismiss }: ToastItemProps) => {
  const styles = {
    success:
      "bg-emerald-500/95 text-white border-emerald-400/50 shadow-emerald-900/20",
    error: "bg-red-500/95 text-white border-red-400/50 shadow-red-900/20",
    info: "bg-slate-600/95 text-white border-slate-500/50 shadow-slate-900/20",
  };

  const icons = {
    success: "✓",
    error: "✕",
    info: "ℹ",
  };

  return (
    <div
      className={`toast-item flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm ${styles[item.type]}`}
      role="alert"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-bold">
        {icons[item.type]}
      </span>
      <p className="text-sm font-medium flex-1">{item.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        className="shrink-0 rounded-lg p-1 hover:bg-white/20 transition opacity-80 hover:opacity-100"
        aria-label="Dismiss"
      >
        <span className="sr-only">Dismiss</span>
        <span aria-hidden>×</span>
      </button>
    </div>
  );
};
