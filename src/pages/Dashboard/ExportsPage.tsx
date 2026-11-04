import { useMemo, useState } from "react";
import {
  useGetExportCatalogQuery,
  useGetExportPreviewQuery,
  downloadExport,
  type ExportFilters,
  type ExportFormat,
  type ExportFilterOption,
} from "@/redux/api/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  LogIn,
  Mail,
  RefreshCw,
  ShieldCheck,
  Table as TableIcon,
  Users,
} from "lucide-react";
import { toast } from "sonner";

const ALL = "__all__";

/** Icons per report key, falling back to a generic table. */
const REPORT_ICONS: Record<string, typeof Users> = {
  users: Users,
  logins: LogIn,
  properties: Building2,
  payments: CreditCard,
  contacts: Mail,
  summary: BarChart3,
};

const FORMAT_META: Record<ExportFormat, { label: string; icon: typeof FileText; hint: string }> = {
  csv: { label: "CSV", icon: FileText, hint: "Every column — opens anywhere" },
  xlsx: { label: "Excel", icon: FileSpreadsheet, hint: "Every column — typed and filterable" },
  pdf: { label: "PDF", icon: FileText, hint: "Key columns — formatted for reading" },
};

function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const err = error as { data?: { message?: string } };
    if (err.data?.message) return err.data.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

/** ISO date for an <input type="date">, N days back from today. */
function daysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

const PRESETS = [
  { label: "Last 7 days", from: () => daysAgo(7), to: () => "" },
  { label: "Last 30 days", from: () => daysAgo(30), to: () => "" },
  { label: "Last 90 days", from: () => daysAgo(90), to: () => "" },
  { label: "All time", from: () => "", to: () => "" },
];

export default function ExportsPage() {
  const { data: catalog, isLoading: catalogLoading, error: catalogError } =
    useGetExportCatalogQuery();

  const [reportKey, setReportKey] = useState("users");
  const [filters, setFilters] = useState<ExportFilters>({});
  const [busyFormat, setBusyFormat] = useState<ExportFormat | null>(null);

  const report = useMemo(
    () => catalog?.reports.find((r) => r.key === reportKey) ?? catalog?.reports[0],
    [catalog, reportKey],
  );

  /** Only the filters this report actually accepts — the rest would be ignored. */
  const activeFilters = useMemo(() => {
    if (!report) return {} as ExportFilters;
    const allowed = new Set(report.filters);
    return Object.fromEntries(
      Object.entries(filters).filter(([k, v]) => allowed.has(k) && v !== "" && v !== undefined),
    ) as ExportFilters;
  }, [report, filters]);

  const {
    data: preview,
    isFetching: previewFetching,
    error: previewError,
    refetch: refetchPreview,
  } = useGetExportPreviewQuery(
    { report: report?.key ?? "users", filters: activeFilters },
    { skip: !report },
  );

  const setFilter = (key: keyof ExportFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: value === ALL ? "" : value }));

  const handleDownload = async (format: ExportFormat) => {
    if (!report) return;
    setBusyFormat(format);
    try {
      const { fileName } = await downloadExport(report.key, format, activeFilters);
      toast.success(`Downloaded ${fileName}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusyFormat(null);
    }
  };

  /** Status options differ per report — each collection has its own states. */
  const statusOptions: ExportFilterOption[] = useMemo(() => {
    if (!catalog || !report) return [];
    if (report.key === "users") return catalog.filterOptions.userStatus;
    if (report.key === "properties") return catalog.filterOptions.propertyStatus;
    if (report.key === "payments") return catalog.filterOptions.paymentStatus;
    if (report.key === "contacts") return catalog.filterOptions.contactStatus ?? [];
    return [];
  }, [catalog, report]);

  if (catalogLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
      </div>
    );
  }

  if (catalogError || !catalog || !report) {
    return (
      <div className="m-6 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-semibold">Could not load the export catalog.</p>
        <p className="mt-1">{getApiErrorMessage(catalogError)}</p>
      </div>
    );
  }

  const tooManyRows = preview?.exceedsLimit ?? false;
  const pdfTooLarge = (preview?.totalRows ?? 0) > catalog.limits.maxPdfRows;

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
      {/* ── Header ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Data Exports</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Download platform records as CSV, Excel or PDF. Every download is recorded in the
            activity log.
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Superadmin only — internal use
        </span>
      </div>

      {/* ── Report picker ── */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {catalog.reports.map((r) => {
          const Icon = REPORT_ICONS[r.key] ?? TableIcon;
          const selected = r.key === report.key;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => setReportKey(r.key)}
              aria-pressed={selected}
              className={`flex h-full flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors ${
                selected
                  ? "border-sky-500 bg-sky-50/60 ring-1 ring-sky-200"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  selected ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <span className="text-sm font-semibold text-slate-900">{r.label}</span>
              <span className="text-xs leading-5 text-slate-500">{r.description}</span>
              <span className="mt-auto pt-1 text-[11px] font-medium text-slate-400">
                {r.columnCount} columns
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Filters ── */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <Button
                key={p.label}
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, from: p.from(), to: p.to() }))
                }
              >
                {p.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="export-from" className="mb-1.5 block text-xs font-medium text-slate-600">
              From date
            </label>
            <Input
              id="export-from"
              type="date"
              value={filters.from ?? ""}
              onChange={(e) => setFilter("from", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="export-to" className="mb-1.5 block text-xs font-medium text-slate-600">
              To date
            </label>
            <Input
              id="export-to"
              type="date"
              value={filters.to ?? ""}
              onChange={(e) => setFilter("to", e.target.value)}
            />
          </div>

          {report.filters.includes("role") && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">User type</span>
              <Select value={filters.role || ALL} onValueChange={(v) => setFilter("role", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All user types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All user types</SelectItem>
                  {catalog.filterOptions.role.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {report.filters.includes("status") && statusOptions.length > 0 && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Status</span>
              <Select value={filters.status || ALL} onValueChange={(v) => setFilter("status", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All statuses</SelectItem>
                  {statusOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {report.filters.includes("sector") && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">
                Property sector
              </span>
              <Select value={filters.sector || ALL} onValueChange={(v) => setFilter("sector", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All sectors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All sectors</SelectItem>
                  {catalog.filterOptions.sector.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {report.filters.includes("listingType") && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Listing type</span>
              <Select
                value={filters.listingType || ALL}
                onValueChange={(v) => setFilter("listingType", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All listing types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All listing types</SelectItem>
                  {catalog.filterOptions.listingType.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {report.filters.includes("purpose") && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Purpose</span>
              <Select value={filters.purpose || ALL} onValueChange={(v) => setFilter("purpose", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All purposes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All purposes</SelectItem>
                  {catalog.filterOptions.purpose.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {report.filters.includes("gateway") && (
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600">Gateway</span>
              <Select value={filters.gateway || ALL} onValueChange={(v) => setFilter("gateway", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All gateways" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All gateways</SelectItem>
                  {catalog.filterOptions.gateway.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFilters({})}
            className="h-8 text-xs"
          >
            Clear filters
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetchPreview()}
            className="h-8 text-xs"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh preview
          </Button>
        </div>
      </div>

      {/* ── Download ── */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Download</h2>
          <p className="text-xs text-slate-500">
            {previewFetching ? (
              "Counting matching records…"
            ) : (
              <>
                <span className="font-semibold text-slate-700">
                  {(preview?.totalRows ?? 0).toLocaleString("en-IN")}
                </span>{" "}
                record{preview?.totalRows === 1 ? "" : "s"} match
                {preview?.filterSummary ? ` · ${preview.filterSummary}` : ""}
              </>
            )}
          </p>
        </div>

        {tooManyRows && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              This selection has more than {catalog.limits.maxRows.toLocaleString("en-IN")} rows and
              will be refused. Narrow the date range.
            </span>
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {catalog.formats.map(({ key }) => {
            const meta = FORMAT_META[key];
            if (!meta) return null;
            const Icon = meta.icon;
            const blocked = tooManyRows || (key === "pdf" && pdfTooLarge);
            const busy = busyFormat === key;

            return (
              <div key={key} className="flex flex-col rounded-lg border border-slate-200 p-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-sky-600" />
                  <span className="text-sm font-semibold text-slate-900">{meta.label}</span>
                </div>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">{meta.hint}</p>
                {key === "pdf" && pdfTooLarge && (
                  <p className="mt-1 text-[11px] font-medium text-amber-700">
                    Over {catalog.limits.maxPdfRows.toLocaleString("en-IN")} rows — use CSV or Excel.
                  </p>
                )}
                <Button
                  type="button"
                  size="sm"
                  disabled={blocked || busy || previewFetching}
                  onClick={() => handleDownload(key)}
                  className="mt-3 h-8 w-full bg-sky-600 text-xs hover:bg-sky-700"
                >
                  {busy ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {busy ? "Preparing…" : `Download ${meta.label}`}
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Preview ── */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5">
          <h2 className="text-sm font-semibold text-slate-900">Preview</h2>
          <p className="text-xs text-slate-500">
            First {catalog.limits.previewRows} rows · {report.columnCount} columns in the file
          </p>
        </div>

        {previewError ? (
          <div className="p-6 text-sm text-red-700">{getApiErrorMessage(previewError)}</div>
        ) : previewFetching ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-sky-600" />
          </div>
        ) : !preview || preview.previewRows.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <TableIcon className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">No records match the selected filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {preview.columns.map((c) => (
                    <th key={c.key} className="whitespace-nowrap px-3 py-2.5">
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.previewRows.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                  >
                    {preview.columns.map((c) => {
                      const value = row[c.key];
                      const text =
                        value === null || value === undefined || value === "" ? "—" : String(value);
                      return (
                        <td
                          key={c.key}
                          title={text}
                          className="max-w-[220px] truncate whitespace-nowrap px-3 py-2 text-slate-700"
                        >
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
