// TicketForm.tsx
import { useState } from "react";
import { ticketService } from "../../service/TicketService";
import type { TicketFormProps, FormData } from "./TicketForm.types";
import type { Priority } from "../../types";

const initialFormData: FormData = {
  title: "",
  description: "",
  priority: "Regular",
};

export const TicketForm = ({ onCreated, addToast }: TicketFormProps) => {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (formData.title.length < 5 || formData.title.length > 80)
      e.title = "Title must be 5–80 characters";
    if (formData.description.length < 20 || formData.description.length > 500)
      e.description = "Description must be 20–500 characters";
    return e;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const eMap = validate();
    setErrors(eMap);
    if (Object.keys(eMap).length) return;

    setLoading(true);
    try {
      await ticketService.createTicket(formData);
      setFormData(initialFormData);
      addToast("success", "Ticket created");
      onCreated();
    } catch (err: unknown) {
      addToast(
        "error",
        err instanceof Error ? err.message : "Failed to create ticket",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-8 space-y-6 shadow-lg"
    >
      <h3 className="text-xl font-semibold text-white text-center">
        Create New Ticket
      </h3>

      <div className="space-y-2">
        <label
          htmlFor="title"
          className="block text-sm font-medium text-slate-300"
        >
          Title
        </label>
        <input
          id="title"
          className="w-full bg-slate-700/50 border border-slate-600/30 rounded-xl px-4 py-2.5 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition shadow-sm"
          placeholder="Enter ticket title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          disabled={loading}
        />
        {errors.title && (
          <p className="text-sm text-red-400 mt-1">{errors.title}</p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-300"
        >
          Description
        </label>
        <textarea
          id="description"
          className="w-full bg-slate-700/50 border border-slate-600/30 rounded-xl px-4 py-2.5 text-white placeholder-slate-400 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none shadow-sm"
          placeholder="Describe the issue in detail"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          disabled={loading}
        />
        {errors.description && (
          <p className="text-sm text-red-400 mt-1">{errors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4">
        <div className="flex flex-col justify-between gap-3">
          <label
            htmlFor="priority"
            className="block text-sm font-medium text-slate-300"
          >
            Priority
          </label>
          <select
            id="priority"
            className="w-full bg-slate-700/50 border border-slate-600/30 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition shadow-sm"
            value={formData.priority}
            onChange={(e) =>
              setFormData({ ...formData, priority: e.target.value as Priority })
            }
            disabled={loading}
          >
            <option value="VIP">🔴 VIP</option>
            <option value="Regular">🟡 Regular</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition mt-8 h-fit inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Creating...
            </>
          ) : (
            "Create Ticket"
          )}
        </button>
      </div>
    </form>
  );
};
