export const QueueSkeleton = () => {
  const rows = 4;
  return (
    <div
      data-testid="queue-skeleton"
      className="bg-slate-800 border border-slate-700 rounded-lg p-8 shadow-lg w-full animate-pulse"
    >
      <div className="flex flex-col items-center gap-4 mb-6">
        <div className="h-6 w-32 rounded bg-slate-700" />
        <div className="h-9 w-28 rounded-lg bg-slate-700" />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-slate-700">
              {["Title", "Priority", "Status", "Created", "Action"].map(
                (label) => (
                  <th
                    key={label}
                    className="text-left text-sm font-semibold text-slate-300 px-4 py-3"
                  >
                    <span className="sr-only">{label}</span>
                    <span className="block h-4 w-16 rounded bg-slate-700" />
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="px-4 py-3">
                  <span className="block h-4 w-48 rounded bg-slate-700/80" />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block h-6 w-16 rounded-full bg-slate-700/80" />
                </td>
                <td className="px-4 py-3">
                  <span className="inline-block h-6 w-14 rounded-full bg-slate-700/80" />
                </td>
                <td className="px-4 py-3">
                  <span className="block h-4 w-20 rounded bg-slate-700/80" />
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="inline-block h-7 w-16 rounded-lg bg-slate-700/80" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
