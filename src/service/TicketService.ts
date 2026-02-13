import type { Ticket, Priority } from "../types";

export const api = {
  async getTickets(): Promise<Ticket[]> {
    const res = await fetch("/tickets");
    return res.json();
  },

  async createTicket(data: {
    title: string;
    description: string;
    priority: Priority;
  }) {
    const res = await fetch("/tickets", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async assignTicket(id: string, agentId: string) {
    const res = await fetch(`/tickets/${id}/assign`, {
      method: "POST",
      body: JSON.stringify({ agentId }),
    });

    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.message);
    }

    return res.json();
  },

  async resolveTicket(id: string) {
    const res = await fetch(`/tickets/${id}/resolve`, {
      method: "POST",
    });
    return res.json();
  },
};

export const ticketService = api;
