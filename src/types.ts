// types.ts
export type Priority = "VIP" | "Regular";
export type Status = "Open" | "Assigned" | "Resolved";

export interface Ticket {
  /**
   * The unique identifier for the ticket.
   */
  id: string;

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

  /**
   * The status of the ticket.
   */
  status: Status;

  /**
   * The date and time the ticket was created.
   */
  createdAt: number;

  /**
   * The ID of the agent assigned to the ticket.
   */
  assignee?: string;
}
