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
