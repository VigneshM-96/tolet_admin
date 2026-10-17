import type { BlogStatus } from "@/common/blog.interface";
import { defaultScheduleValue } from "@/utils/blog";
import { CalendarClock, CircleCheck, FileEdit } from "lucide-react";

type Props = {
  status: BlogStatus;
  onStatusChange: (next: BlogStatus) => void;
  /** Local datetime-input value, "YYYY-MM-DDTHH:mm". */
  publishAt: string;
  onPublishAtChange: (next: string) => void;
  disabled?: boolean;
};

const OPTIONS: {
  value: BlogStatus;
  label: string;
  hint: string;
  icon: typeof CircleCheck;
}[] = [
  {
    value: "published",
    label: "Publish now",
    hint: "Goes live as soon as you save.",
    icon: CircleCheck,
  },
  {
    value: "scheduled",
    label: "Schedule",
    hint: "Publishes automatically at the time you choose.",
    icon: CalendarClock,
  },
  {
    value: "draft",
    label: "Save as draft",
    hint: "Only visible here. Not published.",
    icon: FileEdit,
  },
];

export default function BlogScheduleField({
  status,
  onStatusChange,
  publishAt,
  onPublishAtChange,
  disabled,
}: Props) {
  const isPast = Boolean(publishAt) && new Date(publishAt).getTime() <= Date.now();

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <p className="text-sm font-medium text-slate-800">Publishing</p>
      <p className="mt-0.5 text-xs text-slate-500">
        Choose when this blog goes live.
      </p>

      <div className="mt-3 space-y-2" role="radiogroup" aria-label="Publishing option">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = status === option.value;

          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 transition-colors ${
                selected
                  ? "border-slate-900 bg-slate-50"
                  : "border-slate-200 hover:bg-slate-50"
              } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                type="radio"
                name="blog-publish-option"
                value={option.value}
                checked={selected}
                disabled={disabled}
                onChange={() => onStatusChange(option.value)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-slate-900"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                  {option.label}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                  {option.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {status === "scheduled" && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <label
            htmlFor="blog-publish-at"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Publish on
          </label>
          <input
            id="blog-publish-at"
            type="datetime-local"
            value={publishAt}
            disabled={disabled}
            // The browser blocks earlier picks; the server rejects a past time
            // regardless, since min is only a hint and clocks drift.
            min={defaultScheduleValue(1)}
            onChange={(e) => onPublishAtChange(e.target.value)}
            className="h-11 w-full rounded-md border border-gray-300/60 bg-white px-3 text-sm shadow-xs outline-none transition focus:border-primary"
          />

          {isPast ? (
            <p className="mt-2 rounded-md bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
              That time has already passed. Pick a future date and time, or
              choose &ldquo;Publish now&rdquo;.
            </p>
          ) : (
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {publishAt
                ? `Goes live on ${new Date(publishAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })} (your local time).`
                : "Pick a date and time."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
