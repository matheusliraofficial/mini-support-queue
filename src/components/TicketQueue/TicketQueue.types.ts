import type { ToastType } from "../Toast";
import type { Ticket } from "../../types";

export interface TicketQueueProps {
  tickets: Ticket[];
  refresh: () => void;
  addToast: (type: ToastType, message: string) => void;
}
