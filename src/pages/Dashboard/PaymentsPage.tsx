import { useState } from "react";
import {
  useGetPaymentsQuery,
  useRefundPaymentMutation,
  useSyncPaymentMutation,
  useDeletePaymentMutation,
  type Payment,
  type PaymentStatus,
} from "@/redux/api/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Loader2,
  RefreshCw,
  Trash2,
  RotateCcw,
  RefreshCcw,
} from "lucide-react";
import { toast } from "sonner";

const PAYMENT_STATUSES: PaymentStatus[] = [
  "created",
  "paid",
  "failed",
  "refunded",
  "partially_refunded",
];

interface RefundModalState {
  isOpen: boolean;
  payment: Payment | null;
  partialAmountInr: string;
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

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusColor(status: PaymentStatus) {
  const colors: Record<PaymentStatus, string> = {
    paid: "bg-green-100 text-green-800",
    created: "bg-gray-100 text-gray-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-orange-100 text-orange-800",
    partially_refunded: "bg-yellow-100 text-yellow-800",
  };
  return colors[status] ?? "bg-gray-100 text-gray-800";
}

function canRefund(status: PaymentStatus) {
  return status === "paid" || status === "partially_refunded";
}

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "">("");
  const [search, setSearch] = useState("");
  const [refundModal, setRefundModal] = useState<RefundModalState>({
    isOpen: false,
    payment: null,
    partialAmountInr: "",
  });

  const { data: payments = [], isLoading, isFetching, error, refetch } = useGetPaymentsQuery({
    status: statusFilter || undefined,
    search: search || undefined,
    page,
    limit: 20,
  });

  const [refundPayment, refundState] = useRefundPaymentMutation();
  const [syncPayment, syncState] = useSyncPaymentMutation();
  const [deletePayment, deleteState] = useDeletePaymentMutation();

  const handleRefundClick = (payment: Payment) => {
    setRefundModal({ isOpen: true, payment, partialAmountInr: "" });
  };

  const handleRefund = async (fullRefund: boolean) => {
    if (!refundModal.payment) return;

    const payload: { id: string; amount?: number } = { id: refundModal.payment._id };

    if (!fullRefund && refundModal.partialAmountInr.trim()) {
      const inr = Number(refundModal.partialAmountInr);
      if (!Number.isFinite(inr) || inr <= 0) {
        toast.error("Enter a valid partial refund amount in INR");
        return;
      }
      payload.amount = Math.round(inr * 100);
    }

    try {
      await refundPayment(payload).unwrap();
      toast.success(fullRefund ? "Full refund initiated" : "Partial refund initiated");
      setRefundModal({ isOpen: false, payment: null, partialAmountInr: "" });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleSync = async (id: string) => {
    try {
      await syncPayment(id).unwrap();
      toast.success("Payment synced from Razorpay");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment record? This cannot be undone.")) return;

    try {
      await deletePayment(id).unwrap();
      toast.success("Payment deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const busy = refundState.isLoading || syncState.isLoading || deleteState.isLoading;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Payments</h1>
          <p className="text-sm text-muted-foreground">
            View transactions, sync from Razorpay, issue refunds, or remove records.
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
          placeholder="Search order ID, user, property..."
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
            setStatusFilter(e.target.value as PaymentStatus | "");
            setPage(1);
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {PAYMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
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
                  <th className="px-4 py-3 text-left font-medium">Order / Payment</th>
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium">Property</th>
                  <th className="px-4 py-3 text-left font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                      No payments found
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{payment.orderId}</div>
                        <div className="text-xs text-gray-500">
                          {payment.paymentId ?? "No payment ID yet"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-900">{payment.user?.name || "N/A"}</div>
                        <div className="text-xs text-gray-500">
                          {payment.user?.email || payment.user?.phone || "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[180px] truncate text-gray-900">
                          {payment.propertyTitle || "—"}
                        </div>
                        <div className="text-xs text-gray-500">{payment.propertyCity || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        ₹{payment.amountInr.toLocaleString("en-IN")}
                        <div className="text-xs text-gray-500">{payment.gateway}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(payment.status)}`}
                        >
                          {payment.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Sync from Razorpay"
                            disabled={busy}
                            onClick={() => handleSync(payment._id)}
                            className="rounded p-1.5 text-[#0b8be0] hover:bg-blue-50 disabled:opacity-50"
                          >
                            <RefreshCcw className="h-4 w-4" />
                          </button>
                          {canRefund(payment.status) && (
                            <button
                              type="button"
                              title="Refund"
                              disabled={busy}
                              onClick={() => handleRefundClick(payment)}
                              className="rounded p-1.5 text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            title="Delete"
                            disabled={busy}
                            onClick={() => handleDelete(payment._id)}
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

      {payments.length >= 20 && (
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
        open={refundModal.isOpen}
        onOpenChange={(open) => {
          if (!open) setRefundModal({ isOpen: false, payment: null, partialAmountInr: "" });
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Refund Payment</DialogTitle>
          </DialogHeader>

          {refundModal.payment && (
            <div className="space-y-4">
              <div className="rounded-lg bg-gray-50 p-3 text-sm">
                <p>
                  <span className="text-gray-600">Order:</span> {refundModal.payment.orderId}
                </p>
                <p>
                  <span className="text-gray-600">Amount:</span> ₹
                  {refundModal.payment.amountInr.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Partial refund amount (INR, optional)
                </label>
                <Input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="Leave empty for full refund"
                  value={refundModal.partialAmountInr}
                  onChange={(e) =>
                    setRefundModal({ ...refundModal, partialAmountInr: e.target.value })
                  }
                />
                <p className="mt-1 text-xs text-gray-500">
                  Leave blank to refund the full amount via Razorpay.
                </p>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  variant="outline"
                  onClick={() => setRefundModal({ isOpen: false, payment: null, partialAmountInr: "" })}
                >
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  disabled={refundState.isLoading}
                  onClick={() => handleRefund(false)}
                >
                  {refundState.isLoading ? "Processing..." : "Partial Refund"}
                </Button>
                <Button disabled={refundState.isLoading} onClick={() => handleRefund(true)}>
                  {refundState.isLoading ? "Processing..." : "Full Refund"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
