import { useState } from "react";
import {
  useGetPropertiesQuery,
  useUpdatePropertyStatusMutation,
  useDeletePropertyMutation,
  type Property,
  type PropertyStatus,
} from "@/redux/api/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle, XCircle, AlertCircle, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const PROPERTY_STATUSES: PropertyStatus[] = ["pending", "approved", "rejected", "hold"];

interface StatusModalState {
  isOpen: boolean;
  property: Property | null;
  status: PropertyStatus;
  comments: string;
}

function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "status" in error) {
    const err = error as { status: string | number; data?: { message?: string }; error?: string };
    if (err.status === "FETCH_ERROR") {
      return "Cannot reach the server. Make sure the backend is running on port 7088.";
    }
    if (typeof err.data?.message === "string") return err.data.message;
    if (typeof err.error === "string") return err.error;
  }
  return "Something went wrong. Please try again.";
}

export default function PropertiesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | "">("");
  const [search, setSearch] = useState("");
  const [statusModal, setStatusModal] = useState<StatusModalState>({
    isOpen: false,
    property: null,
    status: "pending",
    comments: "",
  });

  const { data: properties = [], isLoading, isFetching, error, refetch } = useGetPropertiesQuery({
    status: statusFilter || undefined,
    search: search || undefined,
    page,
    limit: 20,
  });

  const [updateStatus, updateStatusState] = useUpdatePropertyStatusMutation();
  const [deleteProperty, deleteState] = useDeletePropertyMutation();

  const handleStatusClick = (property: Property) => {
    setStatusModal({
      isOpen: true,
      property,
      status: property.status,
      comments: "",
    });
  };

  const handleUpdateStatus = async () => {
    if (!statusModal.property) return;

    try {
      await updateStatus({
        id: statusModal.property._id,
        status: statusModal.status,
        comments: statusModal.comments || undefined,
      }).unwrap();

      toast.success("Property status updated");
      setStatusModal({ isOpen: false, property: null, status: "pending", comments: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this property?")) return;

    try {
      await deleteProperty(id).unwrap();
      toast.success("Property deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      pending: "bg-yellow-100 text-yellow-800",
      hold: "bg-blue-100 text-blue-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Properties</h1>
          <p className="text-sm text-muted-foreground">
            Review listings, update moderation status, or remove properties.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search by city, locality, type..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as PropertyStatus | "");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {PROPERTY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {getApiErrorMessage(error)}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#0b8be0]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Property</th>
                  <th className="px-4 py-3 text-left font-medium">Owner</th>
                  <th className="px-4 py-3 text-left font-medium">City</th>
                  <th className="px-4 py-3 text-left font-medium">Rent</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {properties.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No properties found
                    </td>
                  </tr>
                ) : (
                  properties.map((property) => (
                    <tr key={property._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{property.title}</div>
                        <div className="text-xs text-gray-500">
                          {property.propertyType ?? "—"} · {property.locality ?? "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-900">{property.owner?.name || "N/A"}</div>
                        <div className="text-xs text-gray-500">{property.owner?.phone || "—"}</div>
                      </td>
                      <td className="px-4 py-3">{property.city || "N/A"}</td>
                      <td className="px-4 py-3">
                        {property.price != null ? `₹${property.price.toLocaleString("en-IN")}` : "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleStatusClick(property)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-medium hover:opacity-80 ${getStatusColor(property.status)}`}
                        >
                          {getStatusIcon(property.status)}
                          {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleDelete(property._id)}
                          disabled={deleteState.isLoading}
                          className="text-red-600 hover:text-red-800 disabled:opacity-50"
                          aria-label="Delete property"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {properties.length >= 20 && (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <Dialog
        open={statusModal.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setStatusModal({ isOpen: false, property: null, status: "pending", comments: "" });
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Property Status</DialogTitle>
          </DialogHeader>

          {statusModal.property && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Property</p>
                <p className="font-medium">{statusModal.property.title}</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Status</label>
                <Select
                  value={statusModal.status}
                  onValueChange={(val) =>
                    setStatusModal({ ...statusModal, status: val as PropertyStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Comments (optional)</label>
                <Textarea
                  placeholder="Reason for rejection or hold..."
                  value={statusModal.comments}
                  onChange={(e) => setStatusModal({ ...statusModal, comments: e.target.value })}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() =>
                    setStatusModal({ isOpen: false, property: null, status: "pending", comments: "" })
                  }
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateStatus} disabled={updateStatusState.isLoading}>
                  {updateStatusState.isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Status"
                  )}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
