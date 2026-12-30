import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  useGetPropertiesQuery,
  useGetAdminSellPropertiesQuery,
  useGetAdminSellPropertyByIdQuery,
  useUpdateAdminSellPropertyStatusMutation,
  useGetPropertyByIdQuery,
  useUpdatePropertyStatusMutation,
  useDeletePropertyPhotoMutation,
  useClosePropertyMutation,
  useCloseAdminSellPropertyMutation,
  PROPERTY_CLOSE_REASONS,
  type Property,
  type PropertyCloseReason,
  type SellPropertyCloseReason,
  type PropertyDetail,
  type PropertyStatus,
  type SellAdminListing,
} from "@/redux/api/api";
import type { PropertyEditableFields } from "@/redux/api/api";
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
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Ban,
  RefreshCw,
  Eye,
  Pencil,
  Mail,
  MailWarning,
  X,
} from "lucide-react";
import { toast } from "sonner";
import PropertyEditForm from "./_components/property-edit-form";
import { diffEditableValues, toEditableValues } from "@/utils/property-edit";

const PROPERTY_STATUSES: PropertyStatus[] = ["pending", "approved", "rejected", "hold", "closed"];

const closeReasonLabel = (reason?: PropertyCloseReason | null) =>
  PROPERTY_CLOSE_REASONS.find((r) => r.value === reason)?.label ?? null;

const SELL_CLOSE_REASONS: { value: SellPropertyCloseReason; label: string }[] = [
  { value: "sold_out", label: "Property sold" },
  { value: "sold_elsewhere", label: "Sold elsewhere" },
  { value: "no_reason", label: "Closing without providing a reason" },
];

interface CloseModalState {
  isOpen: boolean;
  property: { _id: string; title: string } | null;
  kind: "rental" | "sell";
  reason: PropertyCloseReason | SellPropertyCloseReason | null;
}

interface StatusModalState {
  isOpen: boolean;
  property: Property | SellAdminListing | null;
  kind: "rental" | "sell";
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

function formatCurrency(value?: number | null) {
  if (value == null) return "—";
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function capitalize(value?: string | null) {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatPreferredTenant(value?: string | null) {
  if (!value) return "—";
  if (value.toLowerCase() === "Both") return "Family/Bachelors";
  return capitalize(value);
}

function bhkLabel(count?: number | null) {
  if (!count || count === 0) return "Studio";
  if (count === 1) return "1 BHK";
  if (count === 2) return "2 BHK";
  if (count === 3) return "3 BHK";
  if (count === 4) return "4 BHK";
  return `${count}+ BHK`;
}

function buildPropertyTitle(property: PropertyDetail | Property) {
  const kind = String(property.propertyType ?? "").toLowerCase();
  const loc = property.locality ?? property.city ?? "";

  if (kind === "residential") {
    const bhk = bhkLabel(property.bedRoomCount);
    const sub = property.apartmentType
      ? ` ${property.apartmentType.charAt(0).toUpperCase()}${property.apartmentType.slice(1)}`
      : "";
    return `${bhk}${sub}${loc ? ` in ${loc}` : ""}`;
  }

  if (kind === "commercial") {
    const sub = property.apartmentType
      ? `${property.apartmentType.charAt(0).toUpperCase()}${property.apartmentType.slice(1)} Space`
      : "Commercial Space";
    return `${sub}${loc ? ` in ${loc}` : ""}`;
  }

  if (kind === "paid_guest") {
    const detail = property as PropertyDetail;
    const occ = detail.occupancy
      ? ` — ${detail.occupancy.charAt(0).toUpperCase()}${detail.occupancy.slice(1)} Sharing`
      : "";
    return `PG Accommodation${occ}${loc ? ` in ${loc}` : ""}`;
  }

  return "title" in property && property.title
    ? property.title
    : `Property${loc ? ` in ${loc}` : ""}`;
}


function getNestedValue(source: Record<string, any> | undefined, path: string): any {
  if (!source) return undefined;
  return path.split(".").reduce((value, key) => value?.[key], source);
}

function DetailRow({ label, value }: { label: string; value?: string | number | boolean | null }) {
  if (value === undefined || value === null || value === "") return null;

  const display =
    typeof value === "boolean" ? (value ? "Yes" : "No") : String(value);

  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900 sm:max-w-[65%] sm:text-right">{display}</dd>
    </div>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
      <dl className="space-y-2">{children}</dl>
    </section>
  );
}

export default function PropertiesPage() {
  const [searchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | "">(() => {
    const s = searchParams.get("status");
    return PROPERTY_STATUSES.includes(s as PropertyStatus) ? (s as PropertyStatus) : "";
  });
  const [search, setSearch] = useState("");
  const [listingType, setListingType] = useState<"all" | "rental" | "sell">("all");
  const [viewPropertyId, setViewPropertyId] = useState<string | null>(null);
  const [viewListingType, setViewListingType] = useState<"rental" | "sell">("rental");
  const [viewStatus, setViewStatus] = useState<PropertyStatus>("pending");
  const [viewComments, setViewComments] = useState("");
  const [notifyOwner, setNotifyOwner] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editValues, setEditValues] = useState<PropertyEditableFields>({});
  const [originalValues, setOriginalValues] = useState<PropertyEditableFields>({});
  const [pendingPhotoId, setPendingPhotoId] = useState<string | null>(null);
  const [statusModal, setStatusModal] = useState<StatusModalState>({
  isOpen: false,
  property: null,
  kind: "rental",
  status: "pending",
  comments: "",
});

  const {
    data: properties = [],
    isLoading: rentalsLoading,
    isFetching: rentalsFetching,
    error: rentalsError,
    refetch: refetchRentals,
  } = useGetPropertiesQuery(
    { status: statusFilter || undefined, search: search || undefined, page, limit: 20 },
    { skip: listingType === "sell" },
  );

  const {
    data: sellResponse,
    isLoading: sellLoading,
    isFetching: sellFetching,
    error: sellError,
    refetch: refetchSell,
  } = useGetAdminSellPropertiesQuery(
    { status: statusFilter || undefined, search: search || undefined, page, limit: 20 },
    { skip: listingType === "rental" },
  );

  const isLoading = (listingType !== "sell" && rentalsLoading) || (listingType !== "rental" && sellLoading);
  const isFetching = rentalsFetching || sellFetching;
  const error = (listingType !== "sell" ? rentalsError : undefined) || (listingType !== "rental" ? sellError : undefined);
  const refetch = () => {
    if (listingType !== "sell") void refetchRentals();
    if (listingType !== "rental") void refetchSell();
  };


  type CombinedRow = { kind: "rental"; item: Property } | { kind: "sell"; item: SellAdminListing };
  const combinedRows: CombinedRow[] = [
    ...(listingType !== "sell" ? properties.map((item) => ({ kind: "rental" as const, item })) : []),
    ...(listingType !== "rental" ? (sellResponse?.items ?? []).map((item) => ({ kind: "sell" as const, item })) : []),
  ].sort((a, b) => {
    const dateA = a.kind === "rental" ? a.item.createdAt : a.item.submittedAt || a.item.createdAt;
    const dateB = b.kind === "rental" ? b.item.createdAt : b.item.submittedAt || b.item.createdAt;
    return new Date(dateB || 0).getTime() - new Date(dateA || 0).getTime();
  });

  const handleSellStatusChange = async (item: SellAdminListing, status: PropertyStatus) => {
    try {
      await updateSellStatus({ id: item._id, status }).unwrap();
      toast.success(`Sale listing ${status}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const {
    data: propertyDetail,
    isLoading: detailLoading,
    error: detailError,
  } = useGetPropertyByIdQuery(viewPropertyId!, {
    skip: !viewPropertyId || viewListingType !== "rental",
  });

  const {
    data: sellPropertyDetail,
    isLoading: sellDetailLoading,
    error: sellDetailError,
  } = useGetAdminSellPropertyByIdQuery(viewPropertyId!, {
    skip: !viewPropertyId || viewListingType !== "sell",
  });

  const [updateStatus, updateStatusState] = useUpdatePropertyStatusMutation();
  
  const [closeProperty, closeState] = useClosePropertyMutation();
  const [closeSellProperty, closeSellState] = useCloseAdminSellPropertyMutation();

  const [updateSellStatus, updateSellStatusState] = useUpdateAdminSellPropertyStatusMutation();
  const [closeModal, setCloseModal] = useState<CloseModalState>({
    isOpen: false,
    property: null,
    kind: "rental",
    reason: null,
  });
  const [deletePropertyPhoto] = useDeletePropertyPhotoMutation();

  useEffect(() => {
    if (viewListingType === "rental" && propertyDetail) {
      setViewStatus(propertyDetail.status ?? "pending");
      setViewComments(propertyDetail.comments ?? "");
      // Two copies: one the admin edits, one to diff against on save so only
      // genuinely changed fields are sent.
      const seeded = toEditableValues(propertyDetail);
      setEditValues(seeded);
      setOriginalValues(seeded);
    }
  }, [propertyDetail]);

 const handleStatusClick = (
  property: Property | SellAdminListing,
  kind: "rental" | "sell"
) => {
  setStatusModal({
    isOpen: true,
    property,
    kind,
    status: property.status,
    comments: "",
  });
};

  const handleViewClick = (
    property: Property | SellAdminListing,
    kind: "rental" | "sell",
  ) => {
    setViewPropertyId(property._id);
    setViewListingType(kind);
    setViewStatus(property.status);
    setViewComments("");
    setIsEditing(false);
    setNotifyOwner(true);
  };

  const closeViewModal = () => {
    setViewPropertyId(null);
    setViewListingType("rental");
    setViewStatus("pending");
    setViewComments("");
    setIsEditing(false);
    setEditValues({});
    setOriginalValues({});
    setNotifyOwner(true);
  };

  const handleUpdateStatus = async () => {
  if (!statusModal.property) return;

  try {
    if (statusModal.kind === "sell") {
      await updateSellStatus({
        id: statusModal.property._id,
        status: statusModal.status,
        comments: statusModal.comments || undefined,
      }).unwrap();

      toast.success(`Sale listing ${statusModal.status}`);
    } else {
      await updateStatus({
        id: statusModal.property._id,
        status: statusModal.status,
        comments: statusModal.comments || undefined,
      }).unwrap();

      toast.success("Property status updated");
    }

    setStatusModal({
      isOpen: false,
      property: null,
      kind: "rental",
      status: "pending",
      comments: "",
    });
  } catch (err) {
    toast.error(getApiErrorMessage(err));
  }
};

  const ownerEmail = propertyDetail?.user?.email?.trim() || "";

  /** Turn the server's notification result into something worth reading. */
  const describeNotification = (
    n?: { sent: boolean; to?: string; reason?: string },
  ) => {
    if (!n) return "";
    if (n.sent) return `Owner notified at ${n.to}`;
    switch (n.reason) {
      case "owner-has-no-email":
        return "Owner has no email address — not notified";
      case "send-failed":
        return "Saved, but the notification email failed to send";
      case "notifications-disabled":
        return "Saved without notifying the owner";
      case "comment-unchanged":
        return "Comment unchanged — no email sent";
      default:
        return "";
    }
  };

  const handleRemovePhoto = async (photoId: string) => {
    if (!viewPropertyId) return;
    setPendingPhotoId(photoId);
    try {
      const res = await deletePropertyPhoto({ id: viewPropertyId, photoId }).unwrap();
      toast.success(res.message || "Photo removed");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setPendingPhotoId(null);
    }
  };

  const handleViewStatusUpdate = async (status?: PropertyStatus) => {
    if (!viewPropertyId) return;
    const nextStatus = status ?? viewStatus;

    try {
      if (viewListingType === "sell") {
        await updateSellStatus({
          id: viewPropertyId,
          status: nextStatus,
          comments: viewComments || undefined,
        }).unwrap();
        setViewStatus(nextStatus);
        toast.success(`Sale listing ${nextStatus}`);
        return;
      }

      const changedFields = isEditing
        ? diffEditableValues(originalValues, editValues)
        : {};
      const result = await updateStatus({
        id: viewPropertyId,
        status: nextStatus,
        comments: viewComments || undefined,
        notifyOwner,
        ...changedFields,
      }).unwrap();

      const note = describeNotification(result.notification);
      if (note) toast.info(note);
      setIsEditing(false);
      toast.success(`Property ${nextStatus}`);
      if (status) setViewStatus(status);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleOpenClose = (
    property: { _id: string; title: string },
    kind: "rental" | "sell",
  ) => {
    setCloseModal({ isOpen: true, property, kind, reason: null });
  };

  const resetCloseModal = () =>
    setCloseModal({ isOpen: false, property: null, kind: "rental", reason: null });

  // Closing replaces deletion: the record stays (and stays visible here under
  // the Closed filter), and the owner's listing quota is not restored.
  const handleConfirmClose = async () => {
    if (!closeModal.property || !closeModal.reason) return;

    try {
      if (closeModal.kind === "sell") {
        await closeSellProperty({
          id: closeModal.property._id,
          reason: closeModal.reason as SellPropertyCloseReason,
        }).unwrap();
        toast.success("Sale listing closed");
        void refetchSell();
      } else {
        await closeProperty({
          id: closeModal.property._id,
          reason: closeModal.reason as PropertyCloseReason,
        }).unwrap();
        toast.success("Rental property closed");
        void refetchRentals();
      }

      resetCloseModal();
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
      closed: "bg-gray-200 text-gray-700",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      case "closed":
        return <Ban className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const busy = updateStatusState.isLoading || closeState.isLoading || closeSellState.isLoading;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Properties</h1>
          <p className="text-sm text-muted-foreground">
            Review listings, update moderation status, or close properties.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          autoComplete="off"
          placeholder="Search by city, locality, type..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={listingType}
          onChange={(e) => {
            setListingType(e.target.value as "all" | "rental" | "sell");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          aria-label="Listing type"
        >
          <option value="all">All Listing Types</option>
          <option value="rental">Rental</option>
          <option value="sell">Sell</option>
        </select>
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
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Property</th>
                  <th className="px-4 py-3 text-left font-medium">Owner</th>
                  <th className="px-4 py-3 text-left font-medium">City</th>
                  <th className="px-4 py-3 text-left font-medium">Price</th>
                  <th className="px-4 py-3 text-left font-medium">Views</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {combinedRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                      No listings found
                    </td>
                  </tr>
                ) : (
                  combinedRows.map((row) => {
                    const property = row.item;
                    const isSell = row.kind === "sell";
                    const title = property.title;
                    const locality = property.locality;
                    const ownerName = property.owner?.name;
                    const ownerPhone = property.owner?.phone;
                    const price = isSell ? (property as SellAdminListing).expectedPrice : (property as Property).price;
                    return (
                    <tr key={`${row.kind}-${property._id}`} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 font-mono text-xs text-gray-600 transition-colors hover:bg-gray-200"
                            >
                              {property._id.slice(0, 6)}…
                            </button>
                          </TooltipTrigger>
                          <TooltipContent className="font-mono">{property._id}</TooltipContent>
                        </Tooltip>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{title}</span>
                          <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${isSell ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                            {isSell ? "Sell" : "Rental"}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {(isSell ? (property as SellAdminListing).propertyCategory : (property as Property).propertyType) ?? "—"} · {locality ?? "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-900">{ownerName || "N/A"}</div>
                        <div className="text-xs text-gray-500">{ownerPhone || "—"}</div>
                      </td>
                      <td className="px-4 py-3">{property.city || "N/A"}</td>
                      <td className="px-4 py-3">
                        {price != null ? `₹${price.toLocaleString("en-IN")}` : "N/A"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 tabular-nums text-gray-900">
                          <Eye className="h-3.5 w-3.5 text-gray-400" />
                          {property.viewCount ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
  handleStatusClick(
    property as Property | SellAdminListing,
    isSell ? "sell" : "rental"
  )
}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-medium hover:opacity-80 ${getStatusColor(property.status)}`}
                        >
                          {getStatusIcon(property.status)}
                          {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
                        </button>
                        
                        {!isSell && property.status === "closed" && closeReasonLabel((property as Property).closeReason) && (
                          <div className="mt-1 text-xs text-gray-500">
                            {closeReasonLabel((property as Property).closeReason)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View listing details"
                            onClick={() => handleViewClick(property, isSell ? "sell" : "rental")}
                            className="rounded p-1.5 text-[#0b8be0] hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {property.status !== "closed" && (
                            <button
                              type="button"
                              title={isSell ? "Close sale listing" : "Close rental property"}
                              onClick={() => handleOpenClose(property, isSell ? "sell" : "rental")}
                              disabled={closeState.isLoading || closeSellState.isLoading}
                              className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Ban className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Shown past page 1 even when the page is short, so there is always a way back. */}
      {(page > 1 || properties.length >= 20) && (
        <div className="flex items-center justify-end gap-2">
          <span className="text-sm text-muted-foreground">Page {page}</span>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={
              (listingType === "rental" && properties.length < 20) ||
              (listingType === "sell" && (sellResponse?.items.length ?? 0) < 20) ||
              (listingType === "all" && properties.length < 20 && (sellResponse?.items.length ?? 0) < 20)
            }
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Dialog
        open={Boolean(viewPropertyId)}
        onOpenChange={(open) => {
          if (!open) closeViewModal();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto max-w-[calc(100%-2rem)] sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{viewListingType === "sell" ? "Sale Listing Details" : "Property Details"}</DialogTitle>
          </DialogHeader>

          {viewListingType === "sell" ? (
            sellDetailLoading ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#0b8be0]" />
              </div>
            ) : sellDetailError ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {getApiErrorMessage(sellDetailError)}
              </div>
            ) : sellPropertyDetail ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{String(sellPropertyDetail.title ?? "Sale Listing")}</h2>
                    <p className="text-xs text-gray-500">{String(sellPropertyDetail._id ?? viewPropertyId)}</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {formatCurrency(Number(getNestedValue(sellPropertyDetail, "pricing.expectedPrice") ?? sellPropertyDetail.expectedPrice ?? 0) || null)}
                    </p>
                  </div>
                  <span className={`inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(viewStatus)}`}>
                    {getStatusIcon(viewStatus)}{capitalize(viewStatus)}
                  </span>
                </div>

                <section>
                  <h3 className="mb-2 text-sm font-semibold text-gray-900">
                    Photos ({Array.isArray(sellPropertyDetail.photos) ? sellPropertyDetail.photos.length : 0})
                  </h3>
                  {Array.isArray(sellPropertyDetail.photos) && sellPropertyDetail.photos.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                      {sellPropertyDetail.photos.map((photo: any, index: number) => {
                        const photoUrl = typeof photo === "string" ? photo : photo?.url;
                        if (!photoUrl) return null;
                        return (
                          <a key={photo?._id ?? index} href={photoUrl} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border border-gray-200">
                            <img src={photoUrl} alt="Sale property" className="h-28 w-full object-cover" />
                          </a>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">This listing has no photos.</p>
                  )}
                </section>

                <div className="grid gap-4 md:grid-cols-2">
                  <DetailSection title="Location">
                    <DetailRow label="Locality" value={getNestedValue(sellPropertyDetail, "location.locality") ?? sellPropertyDetail.locality} />
                    <DetailRow label="City" value={getNestedValue(sellPropertyDetail, "location.city") ?? sellPropertyDetail.city} />
                    <DetailRow label="State" value={getNestedValue(sellPropertyDetail, "location.state") ?? sellPropertyDetail.state} />
                    <DetailRow label="Address" value={getNestedValue(sellPropertyDetail, "location.address") ?? sellPropertyDetail.address} />
                  </DetailSection>
                  <DetailSection title="Listing Information">
                    <DetailRow label="Category" value={sellPropertyDetail.propertyCategory} />
                    <DetailRow label="Property Type" value={sellPropertyDetail.propertySubType} />
                    <DetailRow label="Listing Type" value={sellPropertyDetail.listingType} />
                    <DetailRow label="Listed On" value={formatDate(sellPropertyDetail.createdAt ?? sellPropertyDetail.submittedAt)} />
                    <DetailRow label="Unique Views" value={sellPropertyDetail.viewCount ?? 0} />
                    <DetailRow label="Availability" value={sellPropertyDetail.availabilityStatus} />
                    <DetailRow label="Ownership" value={sellPropertyDetail.ownership} />
                  </DetailSection>
                  <DetailSection title="Property Specifications">
                    <DetailRow label="Bedrooms" value={getNestedValue(sellPropertyDetail, "rooms.bedrooms")} />
                    <DetailRow label="Bathrooms" value={getNestedValue(sellPropertyDetail, "rooms.bathrooms")} />
                    <DetailRow label="Balconies" value={getNestedValue(sellPropertyDetail, "rooms.balconies")} />
                    <DetailRow label="Carpet Area" value={[getNestedValue(sellPropertyDetail, "area.carpetArea"), getNestedValue(sellPropertyDetail, "area.unit")].filter(Boolean).join(" ") || undefined} />
                    <DetailRow label="Floor" value={getNestedValue(sellPropertyDetail, "floor.floorNumber")} />
                    <DetailRow label="Total Floors" value={getNestedValue(sellPropertyDetail, "floor.totalFloors")} />
                    <DetailRow label="Facing" value={sellPropertyDetail.facing} />
                    <DetailRow label="Furnishing" value={sellPropertyDetail.furnishing} />
                    <DetailRow label="Property Age" value={sellPropertyDetail.propertyAge} />
                  </DetailSection>
                  <DetailSection title="Financial Details">
                    <DetailRow label="Expected Price" value={formatCurrency(Number(getNestedValue(sellPropertyDetail, "pricing.expectedPrice") ?? sellPropertyDetail.expectedPrice ?? 0) || null)} />
                    <DetailRow label="Monthly Maintenance" value={formatCurrency(getNestedValue(sellPropertyDetail, "pricing.maintenanceMonthly"))} />
                    <DetailRow label="Negotiable" value={getNestedValue(sellPropertyDetail, "pricing.isNegotiable")} />
                  </DetailSection>
                  <DetailSection title="Owner">
                    <DetailRow label="Name" value={sellPropertyDetail.user?.name ?? sellPropertyDetail.owner?.name} />
                    <DetailRow label="Email" value={sellPropertyDetail.user?.email ?? sellPropertyDetail.owner?.email} />
                    <DetailRow label="Phone" value={sellPropertyDetail.user?.phone ?? sellPropertyDetail.owner?.phone} />
                    <DetailRow label="Role" value={capitalize(sellPropertyDetail.user?.role ?? sellPropertyDetail.owner?.role)} />
                  </DetailSection>
                  {(sellPropertyDetail.description || sellPropertyDetail.comments || (Array.isArray(sellPropertyDetail.amenities) && sellPropertyDetail.amenities.length > 0)) && (
                    <DetailSection title="Additional Information">
                      <DetailRow label="Description" value={sellPropertyDetail.description} />
                      <DetailRow label="Amenities" value={Array.isArray(sellPropertyDetail.amenities) ? sellPropertyDetail.amenities.map((item: any) => typeof item === "string" ? item : item?.title ?? item?.name).filter(Boolean).join(", ") : undefined} />
                      <DetailRow label="Admin Comments" value={sellPropertyDetail.comments} />
                    </DetailSection>
                  )}
                </div>

                <section className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <h3 className="mb-3 text-sm font-semibold text-gray-900">Sale Listing Moderation</h3>
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" disabled={updateSellStatusState.isLoading || viewStatus === "approved"} className="bg-green-600 hover:bg-green-700" onClick={() => void handleViewStatusUpdate("approved")}><CheckCircle className="mr-2 h-4 w-4" />Approve</Button>
                      <Button size="sm" variant="outline" disabled={updateSellStatusState.isLoading || viewStatus === "rejected"} onClick={() => void handleViewStatusUpdate("rejected")}><XCircle className="mr-2 h-4 w-4" />Reject</Button>
                      <Button size="sm" variant="outline" disabled={updateSellStatusState.isLoading || viewStatus === "hold"} onClick={() => void handleViewStatusUpdate("hold")}><AlertCircle className="mr-2 h-4 w-4" />Hold</Button>
                      {viewStatus !== "closed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700"
                          disabled={closeSellState.isLoading}
                          onClick={() =>
                            handleOpenClose({
                              _id: String(sellPropertyDetail._id ?? viewPropertyId),
                              title: String(sellPropertyDetail.title ?? "Sale Listing"),
                            }, "sell")
                          }
                        >
                          <Ban className="mr-2 h-4 w-4" />
                          Close Sale Listing
                        </Button>
                      )}
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">Status</label>
                      <Select value={viewStatus} onValueChange={(value) => setViewStatus(value as PropertyStatus)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{PROPERTY_STATUSES.map((status) => <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">Admin Comments</label>
                      <Textarea value={viewComments} onChange={(event) => setViewComments(event.target.value)} placeholder="Add a moderation comment..." rows={3} />
                    </div>
                    <DialogFooter className="px-0 pb-0">
                      <Button variant="outline" onClick={closeViewModal}>Close</Button>
                      <Button disabled={updateSellStatusState.isLoading} onClick={() => void handleViewStatusUpdate()}>
                        {updateSellStatusState.isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Updating...</> : "Update Status"}
                      </Button>
                    </DialogFooter>
                  </div>
                </section>
              </div>
            ) : null
          ) : detailLoading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#0b8be0]" />
            </div>
          ) : detailError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {getApiErrorMessage(detailError)}
            </div>
          ) : propertyDetail ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {buildPropertyTitle(propertyDetail)}
                  </h2>
                  <p className="text-xs text-gray-500">{propertyDetail._id}</p>
                  {propertyDetail.status === "closed" && (
                    <p className="mt-1 text-xs text-gray-600">
                      Closed
                      {propertyDetail.closedBy ? ` by ${propertyDetail.closedBy}` : ""}
                      {propertyDetail.closedAt
                        ? ` on ${new Date(propertyDetail.closedAt).toLocaleDateString("en-IN")}`
                        : ""}
                      {closeReasonLabel(propertyDetail.closeReason)
                        ? ` — ${closeReasonLabel(propertyDetail.closeReason)}`
                        : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(propertyDetail.status)}`}
                  >
                    {getStatusIcon(propertyDetail.status)}
                    {capitalize(propertyDetail.status)}
                  </span>

                  <Button
                    type="button"
                    variant={isEditing ? "secondary" : "outline"}
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                    onClick={() => {
                      // Leaving edit mode discards unsaved field changes by
                      // re-seeding from the loaded property.
                      if (isEditing) setEditValues(originalValues);
                      setIsEditing((v) => !v);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {isEditing ? "Cancel edit" : "Edit"}
                  </Button>
                </div>
              </div>

              <section>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    Photos{" "}
                    <span className="font-normal text-gray-400">
                      ({propertyDetail.photos?.length ?? 0})
                    </span>
                  </h3>
                  {isEditing && (propertyDetail.photos?.length ?? 0) > 0 && (
                    <span className="text-xs text-gray-500">
                      Click the cross on a photo to remove it
                    </span>
                  )}
                </div>

                {propertyDetail.photos && propertyDetail.photos.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {propertyDetail.photos.map((photo) => (
                      <div
                        key={photo._id}
                        className="group relative overflow-hidden rounded-lg border border-gray-200"
                      >
                        <a href={photo.url} target="_blank" rel="noreferrer" className="block">
                          <img
                            src={photo.url}
                            alt="Property"
                            className="h-28 w-full object-cover transition group-hover:scale-105"
                          />
                        </a>

                        {isEditing && (
                          <button
                            type="button"
                            title="Remove this photo"
                            disabled={pendingPhotoId === photo._id}
                            onClick={() => void handleRemovePhoto(photo._id)}
                            className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm transition hover:bg-red-600 hover:text-white disabled:opacity-60"
                          >
                            {pendingPhotoId === photo._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <X className="h-4 w-4" />
                            )}
                            <span className="sr-only">Remove photo</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                    This listing has no photos.
                  </p>
                )}
              </section>

              {isEditing && (
                <section className="rounded-lg border border-[#0b8be0]/30 bg-[#f0f9ff] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">Edit listing details</h3>
                    <p className="text-xs text-gray-500">
                      Only changed fields are saved. Leave a field blank to clear it.
                    </p>
                  </div>
                  <PropertyEditForm
                    values={editValues}
                    onChange={setEditValues}
                    disabled={updateStatusState.isLoading}
                  />
                </section>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <DetailSection title="Location">
                  <DetailRow label="City" value={propertyDetail.city} />
                  <DetailRow label="Locality" value={propertyDetail.locality} />
                  <DetailRow label="State" value={propertyDetail.state} />
                </DetailSection>

                <DetailSection title="Listing Info">
                  <DetailRow label="Property Type" value={capitalize(propertyDetail.propertyType)} />
                  <DetailRow label="Apartment Type" value={capitalize(propertyDetail.apartmentType)} />
                  <DetailRow label="Available From" value={propertyDetail.availableFrom} />
                  <DetailRow label="Listed On" value={formatDate(propertyDetail.createdAt)} />
                  <DetailRow label="Unique Views" value={propertyDetail.viewCount ?? 0} />
                </DetailSection>

                <DetailSection title="Property Specs">
                  <DetailRow label="Bedrooms" value={propertyDetail.bedRoomCount ?? undefined} />
                  <DetailRow label="Bathrooms" value={propertyDetail.bathroomCount ?? undefined} />
                  <DetailRow label="Balconies" value={propertyDetail.balconyCount ?? undefined} />
                  <DetailRow label="Floor" value={propertyDetail.floorNumber ?? undefined} />
                  <DetailRow
                    label="Total Floors"
                    value={propertyDetail.totalNumberOfFloor ?? undefined}
                  />
                  <DetailRow label="Facing" value={capitalize(propertyDetail.propertyFacing)} />
                  <DetailRow label="Area (sq ft)" value={propertyDetail.sqFt} />
                  <DetailRow label="Property Age" value={propertyDetail.propertyAge} />
                  <DetailRow label="Furnished" value={capitalize(propertyDetail.furnishedType)} />
                  <DetailRow label="Rooms" value={propertyDetail.roomCount ?? undefined} />
                  <DetailRow label="Cabins" value={propertyDetail.cabinCount ?? undefined} />
                  <DetailRow
                    label="Meeting Halls"
                    value={propertyDetail.meetingHallCount ?? undefined}
                  />
                  <DetailRow label="Unit Config" value={propertyDetail.unitConfig} />
                  <DetailRow label="Gender" value={capitalize(propertyDetail.gender)} />
                  <DetailRow label="Occupancy" value={capitalize(propertyDetail.occupancy)} />
                  <DetailRow
                    label="Preferred Tenants"
                    value={formatPreferredTenant(propertyDetail.preferredTenant)}
                  />
                  <DetailRow label="Owner At Place" value={capitalize(propertyDetail.ownerAtPlace)} />
                  <DetailRow label="Pets Allowed" value={capitalize(propertyDetail.petsAllowed)} />
                  <DetailRow label="Water Resource" value={propertyDetail.waterResource} />
                </DetailSection>

                <DetailSection title="Financials">
                  <DetailRow label="Monthly Rent" value={formatCurrency(propertyDetail.monthlyRent)} />
                  <DetailRow label="Maintenance" value={formatCurrency(propertyDetail.maintenance)} />
                  <DetailRow label="Security Deposit" value={propertyDetail.securityDeposit} />
                  <DetailRow label="Electricity Bill" value={propertyDetail.electricityBill} />
                  <DetailRow label="Paid Rental Via" value={propertyDetail.paidRentalVia} />
                  <DetailRow label="Notice Period" value={propertyDetail.noticePeriod} />
                  <DetailRow label="E-Agreement" value={propertyDetail.eAgreementType} />
                  <DetailRow
                    label="Broker Excuse"
                    value={propertyDetail.isBrokerExcuse ?? undefined}
                  />
                </DetailSection>

                <DetailSection title="Owner">
                  <DetailRow label="Name" value={propertyDetail.user?.name} />
                  <DetailRow label="Email" value={propertyDetail.user?.email} />
                  <DetailRow label="Phone" value={propertyDetail.user?.phone} />
                  <DetailRow label="Role" value={capitalize(propertyDetail.user?.role)} />
                </DetailSection>

                {(propertyDetail.preferredTimeToTalk?.length ||
                  propertyDetail.availableAmenities?.length ||
                  propertyDetail.additionalDetails ||
                  propertyDetail.comments) && (
                  <DetailSection title="Additional Info">
                    {propertyDetail.preferredTimeToTalk?.length ? (
                      <DetailRow
                        label="Preferred Time"
                        value={propertyDetail.preferredTimeToTalk.join(", ")}
                      />
                    ) : null}
                    {propertyDetail.availableAmenities?.length ? (
                      <DetailRow
                        label="Amenities"
                        value={propertyDetail.availableAmenities.map((a) => a.title).join(", ")}
                      />
                    ) : null}
                    <DetailRow label="Details" value={propertyDetail.additionalDetails} />
                    <DetailRow label="Admin Comments" value={propertyDetail.comments} />
                  </DetailSection>
                )}
              </div>

              <section className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">Moderation</h3>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={busy || propertyDetail.status === "approved"}
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => void handleViewStatusUpdate("approved")}
                    >
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || propertyDetail.status === "rejected"}
                      onClick={() => void handleViewStatusUpdate("rejected")}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || propertyDetail.status === "hold"}
                      onClick={() => void handleViewStatusUpdate("hold")}
                    >
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Hold
                    </Button>
                    {propertyDetail.status !== "closed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700"
                        disabled={busy}
                        onClick={() =>
                          handleOpenClose({
                            _id: propertyDetail._id,
                            title: buildPropertyTitle(propertyDetail),
                          }, "rental")
                        }
                      >
                        <Ban className="mr-2 h-4 w-4" />
                        Close Property
                      </Button>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Status</label>
                    <Select
                      value={viewStatus}
                      onValueChange={(val) => setViewStatus(val as PropertyStatus)}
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
                      placeholder="Write a message to the owner — reason for rejection, what to fix..."
                      value={viewComments}
                      onChange={(e) => setViewComments(e.target.value)}
                      rows={3}
                    />

                    {/* The owner only hears about a comment if they have an
                        address on file, so say which it is up front rather than
                        after the save. */}
                    {ownerEmail ? (
                      <label className="mt-2 flex items-start gap-2.5 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={notifyOwner}
                          onChange={(e) => setNotifyOwner(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-gray-300"
                        />
                        <span>
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Mail className="h-3.5 w-3.5 text-[#0b8be0]" />
                            Email this comment to the owner
                          </span>
                          <span className="mt-0.5 block text-xs text-gray-500">
                            A formal ToLet email will be sent to {ownerEmail}.
                          </span>
                        </span>
                      </label>
                    ) : (
                      <p className="mt-2 flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                        <MailWarning className="mt-0.5 h-4 w-4 shrink-0" />
                        This owner has no email address on file, so the comment
                        will be saved but cannot be emailed to them.
                      </p>
                    )}
                  </div>

                  <DialogFooter className="px-0 pb-0">
                    <Button variant="outline" onClick={closeViewModal}>
                      Close
                    </Button>
                    <Button
                      disabled={busy}
                      onClick={() => void handleViewStatusUpdate()}
                    >
                      {updateStatusState.isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : isEditing ? (
                        "Save Changes"
                      ) : (
                        "Update Status"
                      )}
                    </Button>
                  </DialogFooter>
                </div>
              </section>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={statusModal.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setStatusModal({
  isOpen: false,
  property: null,
  kind: "rental",
  status: "pending",
  comments: "",
});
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
                    setStatusModal({
  isOpen: false,
  property: null,
  kind: "rental",
  status: "pending",
  comments: "",
})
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

      <Dialog
        open={closeModal.isOpen}
        onOpenChange={(open) => {
          if (!open && !closeState.isLoading) resetCloseModal();
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{closeModal.kind === "sell" ? "Why are you closing this sale listing?" : "Why are you closing this property?"}</DialogTitle>
          </DialogHeader>

          {closeModal.property && (
            <div className="space-y-4">
              <p className="text-sm font-medium text-gray-900">{closeModal.property.title}</p>

              <div className="space-y-2">
                {(closeModal.kind === "sell" ? SELL_CLOSE_REASONS : PROPERTY_CLOSE_REASONS).map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                      closeModal.reason === option.value
                        ? "border-[#0b8be0] bg-blue-50"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="admin-close-reason"
                      value={option.value}
                      checked={closeModal.reason === option.value}
                      onChange={() => setCloseModal((m) => ({ ...m, reason: option.value }))}
                      className="h-4 w-4 accent-[#0b8be0]"
                    />
                    {option.label}
                  </label>
                ))}
              </div>

              <p className="text-xs text-gray-500">
                The listing is removed from active listings but kept on record. Closing does not delete the listing.
              </p>

              <DialogFooter>
                <Button variant="outline" onClick={resetCloseModal} disabled={closeState.isLoading || closeSellState.isLoading}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => void handleConfirmClose()}
                  disabled={!closeModal.reason || closeState.isLoading || closeSellState.isLoading}
                >
                  {closeState.isLoading || closeSellState.isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Closing...
                    </>
                  ) : (
                    "Confirm Close"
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
