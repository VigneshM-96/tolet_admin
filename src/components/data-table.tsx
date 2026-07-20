import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import * as React from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import type { PaginationMeta } from "@/common/common.interface";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];

  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (
    updater:
      | RowSelectionState
      | ((old: RowSelectionState) => RowSelectionState),
  ) => void;

  // Sorting
  sorting?: SortingState;
  onSortingChange?: (
    updater: SortingState | ((old: SortingState) => SortingState),
  ) => void;

  onRowSelectionChangeLegacy?: (ids: string[]) => void;

  getRowId?: (row: TData) => string;
  getRowClassName?: (row: TData) => string;

  pagination?: PaginationMeta;
  page?: number;
  onPageChange?: (page: number) => void;
  isFetching?: boolean;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  rowSelection: controlledRowSelection,
  onRowSelectionChange: controlledOnChange,
  sorting: controlledSorting,
  onSortingChange: controlledOnSortingChange,
  onRowSelectionChangeLegacy,
  getRowId,
  getRowClassName,
  pagination,
  page,
  onPageChange,
  isFetching,
}: DataTableProps<TData, TValue>) {
  const [internalRowSelection, setInternalRowSelection] =
    React.useState<RowSelectionState>({});
  const [internalSorting, setInternalSorting] = React.useState<SortingState>(
    [],
  );

  const isControlled = controlledRowSelection !== undefined;
  const rowSelection = isControlled
    ? controlledRowSelection
    : internalRowSelection;
  const setRowSelection = isControlled
    ? controlledOnChange
    : setInternalRowSelection;

  const isSortingControlled = controlledSorting !== undefined;
  const sorting = isSortingControlled ? controlledSorting : internalSorting;
  const setSorting = isSortingControlled
    ? controlledOnSortingChange
    : setInternalSorting;

  const legacyCallbackRef = React.useRef(onRowSelectionChangeLegacy);
  React.useEffect(() => {
    legacyCallbackRef.current = onRowSelectionChangeLegacy;
  }, [onRowSelectionChangeLegacy]);

  const resolvedGetRowId = React.useCallback(
    (row: TData): string => {
      if (getRowId) return String(getRowId(row));
      const anyRow = row as any;
      return String(anyRow._id ?? anyRow.id ?? anyRow.id);
    },
    [getRowId],
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: resolvedGetRowId,
    enableRowSelection: true,
    manualPagination: true,
    manualSorting: true,
    state: {
      rowSelection,
      sorting,
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
  });

  React.useEffect(() => {
    if (!onRowSelectionChangeLegacy || isControlled) return;

    const selectedIds = Object.keys(rowSelection).filter(
      (key) => rowSelection[key],
    );
    legacyCallbackRef.current?.(selectedIds);
  }, [rowSelection, onRowSelectionChangeLegacy, isControlled]);

  const totalRows = pagination?.total ?? data.length;
  const currentPage = page ?? pagination?.page ?? 1;
  const pageCount = pagination?.pages ?? 1;

  const canPrev = Boolean(pagination?.has_prev) && currentPage > 1;
  const canNext = Boolean(pagination?.has_next) && currentPage < pageCount;

  return (
    <div className="min-w-0 overflow-hidden border p-2 sm:p-4 rounded-lg bg-background">
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={getRowClassName?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between py-4 text-sm">
        <div className="text-muted-foreground text-center sm:text-left">
          Total: <span className="font-medium">{totalRows}</span> &nbsp;|&nbsp;
          Page <span className="font-medium">{currentPage}</span> of{" "}
          <span className="font-medium">{pageCount}</span>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(currentPage - 1)}
            disabled={isFetching || !onPageChange || !canPrev}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Previous</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange?.(currentPage + 1)}
            disabled={isFetching || !onPageChange || !canNext}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
