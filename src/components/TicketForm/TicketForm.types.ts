import type { Priority } from "../../types";
import type { ToastType } from "../Toast";

export interface TicketFormProps {
  /**
   * The function to call when the ticket is created.
   */
  onCreated: () => void;

  /**
   * The function to add a toast.
   */
  addToast: (type: ToastType, message: string) => void;
}

export interface FormData {
  /**
   * The title of the ticket.
   */
  title: string;

  /**
   * The description of the ticket.
   */
  description: string;

  /**
   * The priority of the ticket.
   */
  priority: Priority;
}
