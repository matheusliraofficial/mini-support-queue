export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  /**
   * The unique identifier for the toast.
   */
  id: string;

  /**
   * The type of the toast.
   */
  type: ToastType;

  /**
   * The message of the toast.
   */
  message: string;
}

export interface ToastContextValue {
  /**
   * The list of toasts.
   */
  toasts: ToastItem[];

  /**
   * The function to add a toast.
   */
  addToast: (type: ToastType, message: string) => void;

  /**
   * The function to remove a toast.
   */
  removeToast: (id: string) => void;
}

export interface ToastItemProps {
  /**
   * The item to display in the toast.
   */
  item: ToastItem;

  /**
   * The function to dismiss the toast.
   */
  onDismiss: (id: string) => void;
}

export interface ToastListProps {
  /**
   * The list of toasts.
   */
  toasts: ToastItem[];

  /**
   * The function to dismiss the toast.
   */
  onDismiss: (id: string) => void;
}
