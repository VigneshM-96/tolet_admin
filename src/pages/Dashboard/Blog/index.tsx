import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetAllBlogsQuery } from "@/redux/store/endpoints/blogEndpoints";
import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getColumns } from "./_components/columns";

const ALL_STATUSES = "__all__";

const STATUS_TABS: { value: string; label: string }[] = [
  { value: ALL_STATUSES, label: "All" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Drafts" },
];

const AllBlogs = () => {
  const [page, setPage] = useState<number>(1);
  const [searchInput, setSearchInput] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [status, setStatus] = useState<string>(ALL_STATUSES);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryArgs = useMemo(
    () => ({
      page,
      ...(search ? { search } : {}),
      ...(status !== ALL_STATUSES ? { status } : {}),
    }),
    [page, search, status],
  );

  const {
    data: blogsResponse,
    isLoading,
    isFetching,
    isError,
  } = useGetAllBlogsQuery(queryArgs);

  const pagination = blogsResponse?.pagination;
  const blogs = useMemo(() => blogsResponse?.data || [], [blogsResponse?.data]);
  const columns = useMemo(() => getColumns(), []);

  const handlePageChange = (nextPage: number) => {
    setPage((prev) => {
      if (nextPage < 1) return prev;
      const maxPage = pagination?.pages ?? prev;
      if (nextPage > maxPage) return prev;
      return nextPage;
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-2xl font-semibold">All Blogs</h2>

        <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setPage(1);
                setStatus(tab.value);
              }}
              aria-pressed={status === tab.value}
              className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                status === tab.value
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search blogs..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>

          <Link to="/dashboard/blogs/add" className="w-full sm:w-auto">
            <Button className="flex w-full items-center gap-2 sm:w-auto">
              <Plus className="h-4 w-4" />
              Add Blog
            </Button>
          </Link>
        </div>
      </div>

      {isLoading && <TableSkeleton />}

      {isError && (
        <p className="text-center text-red-500">Failed to load blogs</p>
      )}

      {!isLoading && !isError && (
        <DataTable
          columns={columns}
          data={blogs}
          getRowId={(row) => row.id}
          pagination={pagination}
          page={page}
          onPageChange={handlePageChange}
          isFetching={isFetching}
        />
      )}
    </div>
  );
};

export default AllBlogs;
