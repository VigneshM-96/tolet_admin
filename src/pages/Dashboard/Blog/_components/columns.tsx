import type { BlogItem } from "@/common/blog.interface";
import { resolveBlogCoverUrl } from "@/utils/blog";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const getColumns = (): ColumnDef<BlogItem>[] => [
  {
    accessorKey: "blogTitle",
    header: "Blog Title",
    cell: ({ row }) => (
      <div className="min-w-[220px] max-w-[320px]">
        <p className="line-clamp-2 text-sm font-medium text-slate-900">
          {row.original.blogTitle || "—"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "coverImg",
    header: "Cover Image",
    cell: ({ row }) => {
      const src = resolveBlogCoverUrl(row.original.coverImg);

      return (
        <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md border bg-muted">
          {src ? (
            <img
              src={src}
              alt={row.original.blogTitle || "Blog cover"}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
              No image
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "blogUrl",
    header: "Blog URL",
    cell: ({ row }) => (
      <div className="min-w-[180px] max-w-[240px]">
        <p className="truncate text-sm text-muted-foreground">
          {row.original.blogUrl ? `/${row.original.blogUrl}` : "—"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const { status, publishedAt } = row.original;

      if (status === "scheduled") {
        return (
          <div className="min-w-[150px]">
            <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
              Scheduled
            </span>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDateTime(publishedAt) || "—"}
            </p>
          </div>
        );
      }

      if (status === "draft") {
        return (
          <div className="min-w-[150px]">
            <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              Draft
            </span>
          </div>
        );
      }

      return (
        <div className="min-w-[150px]">
          <span className="inline-flex rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
            Published
          </span>
          {publishedAt && (
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDateTime(publishedAt)}
            </p>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => (
      <div className="min-w-[130px] text-sm text-muted-foreground">
        {formatDate(row.original.createdAt)}
      </div>
    ),
  },
  {
    id: "actions",
    header: "Action",
    cell: ({ row }) => <ActionCell blog={row.original} />,
    enableSorting: false,
    enableHiding: false,
    size: 120,
    maxSize: 120,
  },
];
