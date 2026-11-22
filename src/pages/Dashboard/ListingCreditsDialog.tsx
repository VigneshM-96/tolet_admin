import { useEffect, useState } from "react";
import {
  useGetUserByIdQuery,
  useUpdateListingCreditsMutation,
  type ListingQuota,
} from "@/redux/api/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

/** Must match MAX_BONUS_LISTING_CREDITS in the backend (admin.user.validation.js). */
const MAX_BONUS = 100;

type Mode = "add" | "set";

function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = (error as { data?: { message?: string; data?: unknown } }).data;
    // Joi failures come back as { message: "Validation error", data: [details] }.
    if (Array.isArray(data?.data) && typeof data.data[0] === "string") return data.data[0];
    if (typeof data?.message === "string") return data.message;
  }
  return "Something went wrong. Please try again.";
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-900">{value}</p>
      {hint && <p className="text-[10px] text-gray-500">{hint}</p>}
    </div>
  );
}

/** The four numbers an admin needs before changing anything. */
export function ListingQuotaSummary({ quota }: { quota: ListingQuota }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Stat label="Listings posted" value={quota.used} hint="free + paid" />
      <Stat label="Standard free" value={quota.baseFreeLimit} hint={`${quota.baseRemaining} left`} />
      <Stat label="Bonus credits" value={quota.bonusCredits} hint={`${quota.bonusUsed} used`} />
      <Stat label="Free posts left" value={quota.remaining} hint={quota.nextIsFree ? "next post is free" : "next post is paid"} />
    </div>
  );
}

/**
 * Give a landlord or broker extra free listings, or change how many they have.
 * Only future posts are affected — existing listings and payments are untouched.
 */
export default function ListingCreditsDialog({
  userId,
  userLabel,
  onClose,
}: {
  userId: string | null;
  userLabel?: string;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<Mode>("add");
  const [amount, setAmount] = useState("1");

  const { data: user, isLoading, error } = useGetUserByIdQuery(userId!, { skip: !userId });
  const [updateCredits, updateState] = useUpdateListingCreditsMutation();

  const quota = user?.listingQuota ?? null;

  // Fresh form each time the dialog opens for a user.
  useEffect(() => {
    if (userId) {
      setMode("add");
      setAmount("1");
    }
  }, [userId]);

  // In "set" mode, start from the current value so the admin edits rather than retypes.
  const switchMode = (next: Mode) => {
    setMode(next);
    setAmount(next === "set" ? String(quota?.bonusCredits ?? 0) : "1");
  };

  const n = Number(amount);
  const min = mode === "add" ? 1 : 0;
  const maxAllowed = mode === "add" ? MAX_BONUS - (quota?.bonusCredits ?? 0) : MAX_BONUS;
  const valid = amount.trim() !== "" && Number.isInteger(n) && n >= min && n <= maxAllowed;

  const resultingBonus = mode === "add" ? (quota?.bonusCredits ?? 0) + (valid ? n : 0) : valid ? n : quota?.bonusCredits ?? 0;
  const resultingRemaining = (quota?.baseRemaining ?? 0) + resultingBonus;

  const handleSave = async () => {
    if (!userId || !valid) return;
    try {
      const payload = mode === "add" ? { add: n } : { set: n };
      const result = await updateCredits({ id: userId, ...payload }).unwrap();
      toast.success(
        `Free listing credits updated. ${result.listingQuota.remaining} free post(s) now available.`,
      );
      onClose();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <Dialog
      open={Boolean(userId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Free listing credits</DialogTitle>
          <DialogDescription>
            {userLabel ? `${userLabel}: ` : ""}extra free posts on top of the standard allowance.
            Used after the standard free listings, before payment. Existing listings and
            payments are never changed.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#0b8be0]" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {getApiErrorMessage(error)}
          </div>
        ) : !quota ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Free listing credits are only for landlords and brokers.
          </div>
        ) : (
          <div className="space-y-4">
            <ListingQuotaSummary quota={quota} />

            <div className="inline-flex rounded-lg border border-gray-200 p-0.5">
              {(["add", "set"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchMode(m)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    mode === m ? "bg-[#0b8be0] text-white" : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {m === "add" ? "Add credits" : "Set bonus to"}
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="listing-credits-amount" className="mb-1 block text-sm font-medium">
                {mode === "add" ? "How many free posts to add" : "Bonus credits remaining"}
              </label>
              <input
                id="listing-credits-amount"
                type="number"
                inputMode="numeric"
                min={min}
                max={maxAllowed}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
              {!valid ? (
                <p className="mt-1 text-xs text-red-600">
                  {maxAllowed < min
                    ? `This user already has the maximum of ${MAX_BONUS} bonus credits.`
                    : `Enter a whole number from ${min} to ${maxAllowed}.`}
                </p>
              ) : (
                <p className="mt-1 text-xs text-gray-600">
                  After saving: bonus credits <strong>{resultingBonus}</strong>, free posts left{" "}
                  <strong>{resultingRemaining}</strong>.
                  {mode === "set" && n < quota.bonusCredits && " Already-posted listings stay online."}
                </p>
              )}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!quota || !valid || updateState.isLoading} onClick={() => void handleSave()}>
            {updateState.isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
