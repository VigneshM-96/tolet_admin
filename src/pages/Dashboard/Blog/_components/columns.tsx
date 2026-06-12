import type { BlogItem } from "@/common/blog.interface";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import ActionCell from "./action-cell";

function stripHtml(html?: string) {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function truncateText(text: string, maxLength = 70) {
  if (!text) return "—";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}...`;
}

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

export const getColumns = (
  onSelectAll?: () => void,
  onClearSelection?: () => void,
): ColumnDef<BlogItem>[] => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => {
            if (value) onSelectAll?.();
            else onClearSelection?.();
          }}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 44,
      maxSize: 44,
    },
    {
      id: "blog",
      header: "Blog",
      cell: ({ row }) => {
        const { title, image, content } = row.original;
        const preview = truncateText(stripHtml(content), 75);

        return (
          <div className="flex min-w-[320px] items-center gap-3 py-1">
            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-md border bg-muted">
              {image ? (
                <img
                  src={image}
                  alt={title || "Blog image"}
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                  No image
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="line-clamp-1 text-sm font-medium leading-5">
                {title || "—"}
              </div>
              <div className="line-clamp-1 text-xs text-muted-foreground">
                {preview}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "url",
      header: "Slug",
      cell: ({ row }) => {
        const { url } = row.original;

        return (
          <div className="min-w-[180px] max-w-[220px]">
            <div className="truncate text-sm text-muted-foreground">
              /{url || "—"}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <div className="min-w-[130px] text-sm text-muted-foreground">
          {formatDate(row.original.created_at)}
        </div>
      ),
    },
    {
      accessorKey: "updated_at",
      header: "Updated",
      cell: ({ row }) => (
        <div className="min-w-[130px] text-sm text-muted-foreground">
          {formatDate(row.original.updated_at)}
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => <ActionCell blog={row.original} />,
      enableSorting: false,
      enableHiding: false,
      size: 56,
      maxSize: 56,
    },
  ];