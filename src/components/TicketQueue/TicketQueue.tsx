// TicketQueue.tsx
import { useState } from "react";
import { ticketService } from "../../service/TicketService";
import type { TicketQueueProps } from "./TicketQueue.types";
import type { Ticket } from "../../types";

const AGENT_ID = "agent-1";

export const TicketQueue = ({
  tickets,
  refresh,
  addToast,
}: TicketQueueProps) => {
  const [assignNextLoading, setAssignNextLoading] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const assign = async (id: string) => {
    setLoadingId(id);
    try {
      await ticketService.assignTicket(id, AGENT_ID);
      refresh();
      addToast("success", "Ticket assigned successfully");
    } catch (e: unknown) {
      addToast(
        "error",
        e instanceof Error ? e.message : "Failed to assign ticket",
      );
    } finally {
      setLoadingId(null);
    }
  };

  const resolve = async (id: string) => {
    setLoadingId(id);
    try {
      await ticketService.resolveTicket(id);
      refresh();
      addToast("success", "Ticket resolved");
    } catch (e: unknown) {
      addToast(
        "error",
        e instanceof Error ? e.message : "Failed to resolve ticket",
      );
    } finally {
      setLoadingId(null);
    }
  };

  const assignNext = async () => {
    const next = tickets.filter((t) => t.status === "Open").sort(queueSort)[0];
    if (!next) return;
    setAssignNextLoading(true);
    try {
      await ticketService.assignTicket(next.id, AGENT_ID);
      refresh();
      addToast("success", "Next ticket assigned");
    } catch (e: unknown) {
      addToast(
        "error",
        e instanceof Error ? e.message : "Failed to assign ticket",
      );
    } finally {
      setAssignNextLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 shadow-lg w-full">
      <div className="flex flex-col items-center gap-4 mb-6">
        <h3 className="text-lg font-semibold text-white">Active Tickets</h3>
        <button
          onClick={assignNext}
          disabled={
            assignNextLoading || !tickets.some((t) => t.status === "Open")
          }
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm px-4 py-2 rounded-lg font-medium transition inline-flex items-center gap-2"
        >
          {assignNextLoading ? (
            <>
              <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Assigning...
            </>
          ) : (
            <>⚡ Assign Next</>
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left text-sm font-semibold text-slate-300 px-4 py-3">
                Title
              </th>
              <th className="text-left text-sm font-semibold text-slate-300 px-4 py-3">
                Priority
              </th>
              <th className="text-left text-sm font-semibold text-slate-300 px-4 py-3">
                Status
              </th>
              <th className="text-left text-sm font-semibold text-slate-300 px-4 py-3">
                Created
              </th>
              <th className="text-right text-sm font-semibold text-slate-300 px-4 py-3">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {tickets.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-slate-400"
                >
                  No tickets to display
                </td>
              </tr>
            ) : (
              tickets.map((t) => {
                const rowLoading = loadingId === t.id;
                return (
                  <tr key={t.id} className="hover:bg-slate-700/50 transition">
                    <td className="px-4 py-3 text-sm text-white font-medium">
                      {t.title}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          t.priority === "VIP"
                            ? "bg-red-500/20 text-red-200"
                            : "bg-yellow-500/20 text-yellow-200"
                        }`}
                      >
                        {t.priority === "VIP" ? "🔴 VIP" : "🟡 Regular"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          t.status === "Open"
                            ? "bg-blue-500/20 text-blue-200"
                            : t.status === "Assigned"
                              ? "bg-purple-500/20 text-purple-200"
                              : "bg-green-500/20 text-green-200"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-400">
                      {new Date(t.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-right">
                      {t.status === "Open" && (
                        <button
                          onClick={() => assign(t.id)}
                          disabled={rowLoading}
                          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition inline-flex items-center gap-1.5"
                        >
                          {rowLoading ? (
                            <>
                              <span className="inline-block h-3 w-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                              Assign
                            </>
                          ) : (
                            "Assign"
                          )}
                        </button>
                      )}
                      {t.status === "Assigned" && t.assignee === AGENT_ID && (
                        <button
                          onClick={() => resolve(t.id)}
                          disabled={rowLoading}
                          className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition inline-flex items-center gap-1.5"
                        >
                          {rowLoading ? (
                            <>
                              <span className="inline-block h-3 w-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                              Resolve
                            </>
                          ) : (
                            "Resolve"
                          )}
                        </button>
                      )}
                      {t.status === "Resolved" && (
                        <span className="text-slate-400 text-xs">
                          ✓ Complete
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const queueSort = (a: Ticket, b: Ticket) => {
  if (a.priority !== b.priority) {
    return a.priority === "VIP" ? -1 : 1;
  }
  return a.createdAt - b.createdAt;
};
