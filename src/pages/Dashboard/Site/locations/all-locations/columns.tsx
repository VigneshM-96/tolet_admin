import type { LocationItem } from "@/common/location.interface";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Calendar, Globe, Hash, MapPin } from "lucide-react";
import ActionCell from "./action-cell";

const formatDate = (value?: string) => {
  if (!value) return "—";
  try {
    return format(new Date(value), "dd MMM yyyy, HH:mm");
  } catch {
    return "—";
  }
};

const stateBadgeVariant: Record<string, "secondary" | "outline"> = {
  NSW: "secondary",
  VIC: "secondary",
  QLD: "outline",
  WA: "secondary",
  SA: "outline",
  TAS: "outline",
  NT: "secondary",
  ACT: "secondary",
};

export const getColumns = (
  refetchLocations: () => void,
  onEdit?: (location: LocationItem) => void
): ColumnDef<LocationItem>[] => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 40,
      maxSize: 40,
    },

    {
      id: "location",
      header: () => (
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          Location
        </div>
      ),
      cell: ({ row }) => {
        const { locality, state, postcode } = row.original;

        return (
          <div className="flex flex-col py-2 min-w-[220px] max-w-[260px]">
            <div className="flex items-center gap-2">
              <span className="font-medium truncate">{locality || "—"}</span>
              {state && (
                <Badge
                  variant={stateBadgeVariant[state] ?? "outline"}
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  {state}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Hash className="h-3 w-3" />
              <span className="font-mono">{postcode || "—"}</span>
            </div>
          </div>
        );
      },
    },

    {
      id: "statisticalAreas",
      header: () => (
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Globe className="h-3.5 w-3.5" />
          Statistical Areas
        </div>
      ),
      cell: ({ row }) => {
        const {
          SA1_NAME_2021,
          SA2_NAME_2021,
          SA3_NAME_2021,
          SA4_NAME_2021,
        } = row.original;

        const hasData =
          SA2_NAME_2021 || SA3_NAME_2021 || SA4_NAME_2021 || SA1_NAME_2021;

        if (!hasData) {
          return <span className="text-muted-foreground text-xs">—</span>;
        }

        return (
          <div className="space-y-1 py-2 min-w-[240px] text-xs">
            {SA2_NAME_2021 && (
              <div>
                <span className="text-muted-foreground font-medium">SA2</span>
                <span className="ml-2 font-medium">{SA2_NAME_2021}</span>
              </div>
            )}
            {SA3_NAME_2021 && (
              <div>
                <span className="text-muted-foreground font-medium">SA3</span>
                <span className="ml-2">{SA3_NAME_2021}</span>
              </div>
            )}
            {SA4_NAME_2021 && (
              <div>
                <span className="text-muted-foreground font-medium">SA4</span>
                <span className="ml-2">{SA4_NAME_2021}</span>
              </div>
            )}
            {SA1_NAME_2021 && (
              <div className="text-muted-foreground/80">
                <span className="font-medium">SA1</span>
                <span className="ml-2">{SA1_NAME_2021}</span>
              </div>
            )}
          </div>
        );
      },
    },

    {
      accessorKey: "created_at",
      header: () => (
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          Created
        </div>
      ),
      cell: ({ getValue }) => {
        const value = getValue() as string;
        return (
          <div className="text-xs font-medium text-muted-foreground whitespace-nowrap py-2">
            {formatDate(value)}
          </div>
        );
      },
      sortingFn: "datetime",
      size: 140,
    },

    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end py-2">
          <ActionCell
            location={row.original}
            refetchLocations={refetchLocations}
            onEdit={onEdit} 
          />
        </div>
      ),
      enableSorting: false,
      enableHiding: false,
      size: 60,
      maxSize: 60,
    },
  ];