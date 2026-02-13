import { useEffect, useState } from "react";
import type { Ticket, Status } from "../../types";
import { ticketService } from "../../service/TicketService";
import { TicketForm } from "../TicketForm";
import { TicketQueue } from "../TicketQueue";
import { QueueSkeleton } from "../QueueSkeleton";
import { useToast } from "../Toast";

const queueSort = (a: Ticket, b: Ticket) => {
  if (a.priority !== b.priority) {
    return a.priority === "VIP" ? -1 : 1;
  }
  return a.createdAt - b.createdAt;
};

export const AppContent = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const load = async (showSkeleton = false) => {
    try {
      if (showSkeleton) setLoading(true);
      const data = await ticketService.getTickets();
      setTickets(data.sort(queueSort));
    } catch (e: unknown) {
      addToast(
        "error",
        e instanceof Error ? e.message : "Failed to load tickets",
      );
    } finally {
      if (showSkeleton) setLoading(false);
    }
  };

  useEffect(() => {
    load(true);
  }, []);

  const visible = tickets.filter(
    (t) => statusFilter === "All" || t.status === statusFilter,
  );

  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 font-sans flex items-center justify-center">
      <div className="flex flex-col items-center max-w-3xl space-y-6">
        <div className="pb-6 text-center">
          <h1 className="text-4xl font-bold text-white mb-2">Support Queue</h1>
          <p className="text-slate-400 text-sm">
            Manage and track support tickets efficiently
          </p>
        </div>

        <TicketForm onCreated={load} addToast={addToast} />

        <div className="w-full flex flex-col items-center gap-3 bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <label className="text-sm font-medium text-slate-200">
            Filter by status:
          </label>
          <select
            className="w-48 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as Status | "All")}
          >
            <option value="All">All Tickets</option>
            <option value="Open">Open</option>
            <option value="Assigned">Assigned</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {loading ? (
          <QueueSkeleton />
        ) : (
          <TicketQueue tickets={visible} refresh={load} addToast={addToast} />
        )}
      </div>
    </div>
  );
};
