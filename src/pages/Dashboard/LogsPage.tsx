import { useState } from "react";
import {
  useGetAdminLogsQuery,
  useGetAdminLogFiltersQuery,
  useDeleteAdminLogMutation,
  type AdminLogEntry,
} from "@/redux/api/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, RefreshCw, Trash2, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const ALL = "__all__";

function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const err = error as { data?: { message?: string } };
    if (err.data?.message) return err.data.message;
  }
  return "Something went wrong. Please try again.";
}

function formatWhen(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "property.approve" -> "Property · Approve" */
function prettyAction(action: string) {
  return action
    .split(".")
    .map((part) => part.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()))
    .join(" · ");
}

function actionColor(action: string) {
  if (action.includes("delete")) return "bg-red-100 text-red-700";
  if (action.includes("approve")) return "bg-green-100 text-green-700";
  if (action.includes("reject") || action.includes("failed")) return "bg-amber-100 text-amber-700";
  if (action.includes("login")) return "bg-blue-100 text-blue-700";
  return "bg-gray-100 text-gray-700";
}

export default function LogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [entityType, setEntityType] = useState("");
  const [adminId, setAdminId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewLog, setViewLog] = useState<AdminLogEntry | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useGetAdminLogsQuery({
    page,
    limit: 25,
    search: search || undefined,
    action: action || undefined,
    entityType: entityType || undefined,
    adminId: adminId || undefined,
    from: from || undefined,
    to: to || undefined,
  });
  const { data: filters } = useGetAdminLogFiltersQuery();
  const [deleteLog, deleteState] = useDeleteAdminLogMutation();

  const logs = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  const resetToFirstPage = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const handleDelete = async (log: AdminLogEntry) => {
    if (!confirm(`Delete this log entry?\n\n${log.summary ?? log.action}\n\nThis removal is itself recorded.`)) {
      return;
    }
    try {
      await deleteLog(log._id).unwrap();
      toast.success("Log entry deleted — the deletion has been recorded");
      if (viewLog?._id === log._id) setViewLog(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const clearFilters = () => {
    setSearch(""); setAction(""); setEntityType(""); setAdminId(""); setFrom(""); setTo(""); setPage(1);
  };

  const hasFilters = Boolean(search || action || entityType || adminId || from || to);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Logs</h1>
          <p className="text-sm text-muted-foreground">
            Every action taken by an admin, including sign-ins and log deletions.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-2 rounded-lg border border-gray-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-6">
        <Input
          placeholder="Search admin, action, summary…"
          value={search}
          onChange={(e) => resetToFirstPage(setSearch)(e.target.value)}
          className="lg:col-span-2"
        />

        <Select
          value={action || ALL}
          onValueChange={(v) => resetToFirstPage(setAction)(v === ALL ? "" : v)}
        >
          <SelectTrigger><SelectValue placeholder="All actions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All actions</SelectItem>
            {(filters?.actions ?? []).map((a) => (
              <SelectItem key={a} value={a}>{prettyAction(a)}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={adminId || ALL}
          onValueChange={(v) => resetToFirstPage(setAdminId)(v === ALL ? "" : v)}
        >
          <SelectTrigger><SelectValue placeholder="All admins" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All admins</SelectItem>
            {(filters?.admins ?? []).map((a) => (
              <SelectItem key={a._id} value={a._id}>{a.name || a.email || a._id}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input type="date" value={from} onChange={(e) => resetToFirstPage(setFrom)(e.target.value)} />
        <Input type="date" value={to} onChange={(e) => resetToFirstPage(setTo)(e.target.value)} />
      </div>

      {hasFilters && (
        <button type="button" onClick={clearFilters} className="text-xs text-[#0b8be0] hover:underline">
          Clear filters
        </button>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#0b8be0]" />
          </div>
        ) : error ? (
          <div className="px-4 py-10 text-center text-sm text-red-600">
            {getApiErrorMessage(error)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr className="text-gray-600">
                  <th className="px-4 py-3 text-left font-medium">When</th>
                  <th className="px-4 py-3 text-left font-medium">Admin</th>
                  <th className="px-4 py-3 text-left font-medium">Action</th>
                  <th className="px-4 py-3 text-left font-medium">Summary</th>
                  <th className="px-4 py-3 text-left font-medium">Result</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No log entries found
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-600">
                        {formatWhen(log.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{log.adminName || "—"}</div>
                        <div className="text-xs text-gray-500">{log.adminEmail || ""}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${actionColor(log.action)}`}>
                          {prettyAction(log.action)}
                        </span>
                      </td>
                      <td className="max-w-[320px] px-4 py-3 text-gray-700">{log.summary || "—"}</td>
                      <td className="px-4 py-3">
                        {log.success ? (
                          <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                            {log.statusCode ?? "OK"}
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-700">
                            {log.statusCode ?? "Failed"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewLog(log)}
                            title="View details"
                            className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-[#0b8be0]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(log)}
                            disabled={deleteState.isLoading}
                            title="Delete entry"
                            className="rounded p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.total > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Page {data.page} of {totalPages} · {data.total} entr{data.total === 1 ? "y" : "ies"}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages || isFetching}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Detail */}
      <Dialog open={Boolean(viewLog)} onOpenChange={(open) => { if (!open) setViewLog(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-[calc(100%-2rem)] sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Log entry</DialogTitle>
          </DialogHeader>
          {viewLog && (
            <div className="space-y-4">
              <dl className="grid gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
                {[
                  ["When", formatWhen(viewLog.createdAt)],
                  ["Admin", viewLog.adminName || "—"],
                  ["Email", viewLog.adminEmail || "—"],
                  ["Role", viewLog.adminRole || "—"],
                  ["Action", prettyAction(viewLog.action)],
                  ["Summary", viewLog.summary || "—"],
                  ["Entity", [viewLog.entityType, viewLog.entityId].filter(Boolean).join(" · ") || "—"],
                  ["Request", [viewLog.method, viewLog.path].filter(Boolean).join(" ") || "—"],
                  ["Status", String(viewLog.statusCode ?? "—")],
                  ["IP", viewLog.ip || "—"],
                  ["User agent", viewLog.userAgent || "—"],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
                    <dd className="break-all text-gray-900 sm:max-w-[65%] sm:text-right">{value}</dd>
                  </div>
                ))}
              </dl>

              {viewLog.meta && Object.keys(viewLog.meta).length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                    Request details
                  </p>
                  <pre className="max-h-64 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
                    {JSON.stringify(viewLog.meta, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
