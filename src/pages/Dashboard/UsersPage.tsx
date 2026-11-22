import { useEffect, useState } from "react";
import {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  type AppUser,
  type UserRole,
  type UserStatus,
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
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  RefreshCw,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  ExternalLink,
  FileText,
  Maximize2,
  X,
  Gift,
} from "lucide-react";
import { toast } from "sonner";
import ListingCreditsDialog, { ListingQuotaSummary } from "./ListingCreditsDialog";

const USER_STATUSES: UserStatus[] = ["Active", "Inactive"];
const USER_ROLES: UserRole[] = ["tenant", "landlord", "broker"];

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

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


/** "aadhaar" -> "Aadhaar". Falls back to the raw value for anything unmapped. */
const KYC_TYPE_LABELS: Record<string, string> = {
  aadhaar: "Aadhaar",
  pan: "PAN Card",
  passport: "Passport",
  driving_license: "Driving Licence",
  voter_id: "Voter ID",
};

/** dob is a bare "YYYY-MM-DD" — parsed piecewise so no timezone can shift the day. */
function formatDob(value: string | null | undefined) {
  if (!value) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return value;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getStatusColor(status: UserStatus) {
  return status === "Active"
    ? "bg-green-100 text-green-800"
    : "bg-red-100 text-red-800";
}

function getRoleColor(role: UserRole) {
  const colors: Record<UserRole, string> = {
    tenant: "bg-blue-100 text-blue-800",
    landlord: "bg-purple-100 text-purple-800",
    broker: "bg-orange-100 text-orange-800",
  };
  return colors[role];
}

/** Toggle rows in Manage User read green when on, red when off. */
function toggleRowClass(on: boolean) {
  return `flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
    on ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
  }`;
}

function BoolBadge({ value, trueLabel, falseLabel }: { value: boolean; trueLabel: string; falseLabel: string }) {
  return value ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
      <CheckCircle2 className="h-3.5 w-3.5" />
      {trueLabel}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
      <XCircle className="h-3.5 w-3.5" />
      {falseLabel}
    </span>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === "") return null;

  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900 sm:max-w-[65%] sm:text-right">{value}</dd>
    </div>
  );
}

function DetailSection({
  title,
  children,
  tone = "positive",
}: {
  title: string;
  children: React.ReactNode;
  /** "negative" turns the panel red — used when the section needs attention. */
  tone?: "positive" | "negative";
}) {
  return (
    <section
      className={
        tone === "negative"
          ? "rounded-lg border border-red-200 bg-red-50 p-4"
          : "rounded-lg border border-green-200 bg-green-50 p-4"
      }
    >
      <h3 className="mb-3 text-sm font-semibold text-gray-900">{title}</h3>
      <dl className="space-y-2">{children}</dl>
    </section>
  );
}

type PreviewTarget = { label: string; url: string };

/** Cloudinary keeps the extension, so the type is readable straight off the URL. */
function isPdfUrl(url: string) {
  return /\.pdf(\?|$)/i.test(url);
}

/**
 * A thumbnail of the document rather than a link off to another tab. Clicking it
 * opens the lightbox over the detail dialog.
 */
function DocumentPreview({
  label,
  url,
  onOpen,
}: {
  label: string;
  url?: string | null;
  onOpen: (target: PreviewTarget) => void;
}) {
  // Declared before the early return so the hook order stays stable across renders.
  const [broken, setBroken] = useState(false);

  if (!url) return null;

  const renderAsImage = !isPdfUrl(url) && !broken;

  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className="sm:text-right">
        <button
          type="button"
          onClick={() => onOpen({ label, url })}
          title={`View ${label}`}
          className="group relative block overflow-hidden rounded-md border border-gray-200 bg-white transition-colors hover:border-[#0b8be0]"
        >
          {renderAsImage ? (
            <img
              src={url}
              alt={label}
              loading="lazy"
              // Covers extensionless or non-image URLs that slipped past isPdfUrl.
              onError={() => setBroken(true)}
              className="h-16 w-24 object-cover"
            />
          ) : (
            <span className="flex h-16 w-24 flex-col items-center justify-center gap-1 bg-gray-50 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
              <FileText className="h-5 w-5 text-gray-400" />
              {isPdfUrl(url) ? "PDF" : "File"}
            </span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
            <Maximize2 className="h-4 w-4 text-white" />
          </span>
        </button>
      </dd>
    </div>
  );
}

/** Full-size view. A plain overlay rather than a nested Dialog, which would fight
 *  the detail dialog for focus and scroll lock. */
function DocumentLightbox({
  target,
  onClose,
}: {
  target: PreviewTarget | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();   // otherwise the detail dialog closes underneath
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [target, onClose]);

  if (!target) return null;

  const pdf = isPdfUrl(target.url);

  // `pointer-events-auto` below is load-bearing. A modal Radix dialog sets
  // `pointer-events: none` on <body> and re-enables it only on its own layer. This
  // overlay is a descendant of <body> but not of that layer, so without it every
  // click lands on the dialog underneath instead of the close button.
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={target.label}
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 p-4"
    >
      <div className="mb-3 flex w-full max-w-4xl items-center justify-between gap-4">
        <p className="truncate text-sm font-medium text-white">{target.label}</p>
        <div className="flex items-center gap-3">
          <a
            href={target.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs text-white/70 hover:text-white"
          >
            Open original
            <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Stop propagation so clicking the document itself does not dismiss. */}
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-4xl">
        {pdf ? (
          <iframe
            src={target.url}
            title={target.label}
            className="h-[80vh] w-full rounded-lg border-0 bg-white"
          />
        ) : (
          <img
            src={target.url}
            alt={target.label}
            className="mx-auto max-h-[80vh] w-auto max-w-full rounded-lg bg-white object-contain"
          />
        )}
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<UserStatus | "">("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [search, setSearch] = useState("");
  const [viewUserId, setViewUserId] = useState<string | null>(null);
  const [viewStatus, setViewStatus] = useState<UserStatus>("Active");
  const [viewRole, setViewRole] = useState<UserRole>("tenant");
  const [viewApproved, setViewApproved] = useState(false);
  const [viewChannelPartner, setViewChannelPartner] = useState(false);
  const [viewKycVerified, setViewKycVerified] = useState(false);
  const [preview, setPreview] = useState<PreviewTarget | null>(null);
  const [creditsUser, setCreditsUser] = useState<{ id: string; label: string } | null>(null);

  const { data: users = [], isLoading, isFetching, error, refetch } = useGetUsersQuery({
    status: statusFilter || undefined,
    role: roleFilter || undefined,
    search: search || undefined,
    page,
    limit: 20,
  });

  const {
    data: userDetail,
    isLoading: detailLoading,
    error: detailError,
  } = useGetUserByIdQuery(viewUserId!, {
    skip: !viewUserId,
  });

  const [updateUser, updateState] = useUpdateUserMutation();
  const [deleteUser, deleteState] = useDeleteUserMutation();

  useEffect(() => {
    if (userDetail) {
      setViewStatus(userDetail.status);
      setViewRole(userDetail.role);
      setViewApproved(userDetail.isApproved);
      setViewChannelPartner(userDetail.isChannelPartner);
      setViewKycVerified(Boolean(userDetail.kycVerified));
    }
  }, [userDetail]);

  const handleViewClick = (user: AppUser) => {
    setViewUserId(user._id);
    setViewStatus(user.status);
    setViewRole(user.role);
    setViewApproved(user.isApproved);
    setViewChannelPartner(user.isChannelPartner);
    setViewKycVerified(Boolean(user.kycVerified));
  };

  const closeViewModal = () => {
    setViewUserId(null);
    setViewStatus("Active");
    setViewRole("tenant");
    setViewApproved(false);
    setViewChannelPartner(false);
    setViewKycVerified(false);
    setPreview(null);
  };

  const handleUpdateUser = async (overrides?: Partial<{
    status: UserStatus;
    role: UserRole;
    isApproved: boolean;
    isChannelPartner: boolean;
    kycVerified: boolean;
  }>) => {
    if (!viewUserId) return;

    const payload = {
      status: overrides?.status ?? viewStatus,
      role: overrides?.role ?? viewRole,
      isApproved: overrides?.isApproved ?? viewApproved,
      isChannelPartner: overrides?.isChannelPartner ?? viewChannelPartner,
      kycVerified: overrides?.kycVerified ?? viewKycVerified,
    };

    try {
      await updateUser({ id: viewUserId, ...payload }).unwrap();
      toast.success("User updated successfully");

      if (overrides?.status) setViewStatus(overrides.status);
      if (overrides?.role) setViewRole(overrides.role);
      if (overrides?.isApproved !== undefined) setViewApproved(overrides.isApproved);
      if (overrides?.isChannelPartner !== undefined) {
        setViewChannelPartner(overrides.isChannelPartner);
      }
      if (overrides?.kycVerified !== undefined) setViewKycVerified(overrides.kycVerified);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (user: AppUser) => {
    const confirmed = confirm(
      `Delete ${user.name || user.email}? This will also remove their OTPs, properties, and payments.`,
    );
    if (!confirmed) return;

    try {
      const result = await deleteUser(user._id).unwrap();
      toast.success(
        `User deleted (${result.relatedDeleted.properties} properties, ${result.relatedDeleted.payments} payments removed)`,
      );
      if (viewUserId === user._id) {
        closeViewModal();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const busy = updateState.isLoading || deleteState.isLoading;
  const showChannelPartner = viewRole === "landlord" || viewRole === "broker";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Users</h1>
          <p className="text-sm text-muted-foreground">
            View user profiles, manage account status, roles, and access.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <input
          type="search"
          autoComplete="off"
          placeholder="Search name, email, phone..."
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
            setStatusFilter(e.target.value as UserStatus | "");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {USER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as UserRole | "");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Roles</option>
          {USER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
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
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium">Contact</th>
                  <th className="px-4 py-3 text-left font-medium">Role</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Verified</th>
                  <th className="px-4 py-3 text-left font-medium">KYC</th>
                  <th className="px-4 py-3 text-left font-medium">Joined</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{user.name || "—"}</div>
                        <div className="text-xs text-gray-500">{user._id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-900">{user.email || "—"}</div>
                        <div className="text-xs text-gray-500">{user.phone || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getRoleColor(user.role)}`}
                        >
                          {user.role}
                        </span>
                        {user.isChannelPartner && (
                          <div className="mt-1 text-[10px] font-medium text-orange-600">
                            Channel Partner
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(user.status)}`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.isVerified ? (
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-gray-400" />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {user.kycVerified ? (
                          <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-medium text-green-700">
                            Verified
                          </span>
                        ) : user.reffrenceId ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                            In review
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-500">
                            Not submitted
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View user details"
                            disabled={busy}
                            onClick={() => handleViewClick(user)}
                            className="rounded p-1.5 text-[#0b8be0] hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {(user.role === "landlord" || user.role === "broker") && (
                            <button
                              type="button"
                              title="Free listing credits"
                              disabled={busy}
                              onClick={() =>
                                setCreditsUser({ id: user._id, label: user.name || user.email || user._id })
                              }
                              className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                            >
                              <Gift className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Delete user"
                            disabled={busy}
                            onClick={() => handleDelete(user)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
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

      {users.length >= 20 && (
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
        open={Boolean(viewUserId)}
        onOpenChange={(open) => {
          if (!open) closeViewModal();
        }}
      >
        {/* The lightbox is mounted outside this content (it has to sit above the
            dialog), so Radix counts every click on it as an outside click and would
            dismiss the whole detail dialog. While a document is open, swallow the
            dismissal — the lightbox closes itself and its own Escape handler runs. */}
        <DialogContent
          className="max-h-[90vh] overflow-y-auto max-w-[calc(100%-2rem)] sm:max-w-3xl"
          onInteractOutside={(e) => {
            if (preview) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (preview) e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>

          {detailLoading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#0b8be0]" />
            </div>
          ) : detailError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {getApiErrorMessage(detailError)}
            </div>
          ) : userDetail ? (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {userDetail.name || "Unnamed user"}
                  </h2>
                  <p className="text-sm text-gray-600">{userDetail.email || "—"}</p>
                  <p className="text-xs text-gray-500">{userDetail._id}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getRoleColor(userDetail.role)}`}
                  >
                    {userDetail.role}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(userDetail.status)}`}
                  >
                    {userDetail.status}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <DetailSection title="Profile">
                  <DetailRow label="Name" value={userDetail.name} />
                  <DetailRow label="Email" value={userDetail.email} />
                  <DetailRow label="Phone" value={userDetail.phone} />
                  <DetailRow label="Date of Birth" value={userDetail.dob ? formatDob(userDetail.dob) : null} />
                  <DetailRow label="Address" value={userDetail.address} />
                  <DetailRow label="Joined" value={formatDate(userDetail.createdAt)} />
                  <DetailRow label="Last Updated" value={formatDate(userDetail.updatedAt)} />
                </DetailSection>

                <DetailSection title="Account">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Verified
                    </dt>
                    <dd className="text-sm sm:text-right">
                      <BoolBadge
                        value={userDetail.isVerified}
                        trueLabel="Verified"
                        falseLabel="Not verified"
                      />
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Approved
                    </dt>
                    <dd className="text-sm sm:text-right">
                      <BoolBadge
                        value={userDetail.isApproved}
                        trueLabel="Approved"
                        falseLabel="Not approved"
                      />
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Channel Partner
                    </dt>
                    <dd className="text-sm sm:text-right">
                      <BoolBadge
                        value={userDetail.isChannelPartner}
                        trueLabel="Yes"
                        falseLabel="No"
                      />
                    </dd>
                  </div>
                </DetailSection>

                {(userDetail.reraNum ||
                  userDetail.servingArea ||
                  userDetail.postalCode ||
                  userDetail.file) && (
                  <DetailSection title="Professional Info">
                    <DetailRow label="RERA Number" value={userDetail.reraNum} />
                    <DetailRow label="Serving Area" value={userDetail.servingArea} />
                    <DetailRow label="Postal Code" value={userDetail.postalCode} />
                    <DocumentPreview label="Registration File" url={userDetail.file} onOpen={setPreview} />
                  </DetailSection>
                )}

                {/* Always rendered, so an admin can see at a glance that nothing
                    has been submitted rather than the section simply vanishing. */}
                <DetailSection title="KYC" tone={userDetail.kycVerified ? "positive" : "negative"}>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      KYC Verified
                    </dt>
                    <dd className="text-sm sm:text-right">
                      <BoolBadge
                        value={Boolean(userDetail.kycVerified)}
                        trueLabel="Verified"
                        falseLabel={userDetail.reffrenceId ? "In review" : "Not submitted"}
                      />
                    </dd>
                  </div>
                  <DetailRow label="Reference ID" value={userDetail.reffrenceId} />
                  <DetailRow
                    label="Document Type"
                    value={
                      userDetail.kycType
                        ? KYC_TYPE_LABELS[userDetail.kycType] ?? userDetail.kycType
                        : null
                    }
                  />
                  <DocumentPreview label="ID Front" url={userDetail.idFront} onOpen={setPreview} />
                  <DocumentPreview label="ID Back" url={userDetail.idBack} onOpen={setPreview} />
                  {!userDetail.idFront && !userDetail.idBack && (
                    <p className="text-sm text-gray-500">No documents uploaded yet.</p>
                  )}
                </DetailSection>
              </div>

              {userDetail.listingQuota && (
                <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">Free Listing Credits</h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setCreditsUser({
                          id: userDetail._id,
                          label: userDetail.name || userDetail.email || userDetail._id,
                        })
                      }
                    >
                      <Gift className="mr-2 h-4 w-4" />
                      Manage credits
                    </Button>
                  </div>
                  <ListingQuotaSummary quota={userDetail.listingQuota} />
                </section>
              )}

              <section className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">Manage User</h3>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={busy || userDetail.status === "Active"}
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => void handleUpdateUser({ status: "Active" })}
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Set Active
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy || userDetail.status === "Inactive"}
                      onClick={() => void handleUpdateUser({ status: "Inactive" })}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Set Inactive
                    </Button>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Account Status</label>
                    <Select
                      value={viewStatus}
                      onValueChange={(val) => setViewStatus(val as UserStatus)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {USER_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">Role</label>
                    <Select
                      value={viewRole}
                      onValueChange={(val) => setViewRole(val as UserRole)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {USER_ROLES.map((role) => (
                          <SelectItem key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className={toggleRowClass(viewApproved)}>
                    <div>
                      <p className="text-sm font-medium">Approved</p>
                      <p className="text-xs text-gray-500">Allow user on the platform</p>
                    </div>
                    <Switch checked={viewApproved} onCheckedChange={setViewApproved} />
                  </div>

                  {showChannelPartner && (
                    <div className={toggleRowClass(viewChannelPartner)}>
                      <div>
                        <p className="text-sm font-medium">Channel Partner</p>
                        <p className="text-xs text-gray-500">Mark as broker/agent partner</p>
                      </div>
                      <Switch checked={viewChannelPartner} onCheckedChange={setViewChannelPartner} />
                    </div>
                  )}

                  <div className={toggleRowClass(viewKycVerified)}>
                    <div>
                      <p className="text-sm font-medium">KYC Verified</p>
                      <p className="text-xs text-gray-500">
                        Approve the submitted identity documents
                      </p>
                    </div>
                    <Switch checked={viewKycVerified} onCheckedChange={setViewKycVerified} />
                  </div>

                  <DialogFooter className="px-0 pb-0">
                    <Button variant="outline" onClick={closeViewModal}>
                      Close
                    </Button>
                    <Button disabled={busy} onClick={() => void handleUpdateUser()}>
                      {updateState.isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </DialogFooter>
                </div>
              </section>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <DocumentLightbox target={preview} onClose={() => setPreview(null)} />

      <ListingCreditsDialog
        userId={creditsUser?.id ?? null}
        userLabel={creditsUser?.label}
        onClose={() => setCreditsUser(null)}
      />
    </div>
  );
}
