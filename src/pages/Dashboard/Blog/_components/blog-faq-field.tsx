import type { BlogFaq } from "@/common/blog.interface";
import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from "lucide-react";

type Props = {
  value: BlogFaq[];
  onChange: (next: BlogFaq[]) => void;
  disabled?: boolean;
};

/**
 * FAQ list editor.
 *
 * Entries missing a question or an answer are dropped by the server rather than
 * rejected, so a half-written row never blocks a save — the count shown below
 * reflects what will actually be stored.
 */
export default function BlogFaqField({ value, onChange, disabled }: Props) {
  const update = (index: number, patch: Partial<BlogFaq>) =>
    onChange(value.map((faq, i) => (i === index ? { ...faq, ...patch } : faq)));

  const add = () => onChange([...value, { question: "", answer: "" }]);

  const removeAt = (index: number) =>
    onChange(value.filter((_, i) => i !== index));

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const completeCount = value.filter(
    (faq) => faq.question.trim() && faq.answer.trim(),
  ).length;

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
          <p className="text-sm text-slate-500">No FAQs yet.</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Add questions readers commonly ask about this topic.
          </p>
        </div>
      ) : (
        value.map((faq, index) => (
          <div
            key={index}
            className="rounded-md border border-slate-200 bg-white p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <GripVertical className="h-3.5 w-3.5 text-slate-300" />
                Question {index + 1}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={disabled || index === 0}
                  aria-label="Move FAQ up"
                  className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={disabled || index === value.length - 1}
                  aria-label="Move FAQ down"
                  className="rounded p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  disabled={disabled}
                  aria-label="Remove FAQ"
                  className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              type="text"
              value={faq.question}
              disabled={disabled}
              onChange={(e) => update(index, { question: e.target.value })}
              placeholder="What do readers ask?"
              className="h-10 w-full rounded-md border border-gray-300/60 bg-white px-3 text-sm outline-none transition focus:border-primary"
            />

            <textarea
              value={faq.answer}
              disabled={disabled}
              onChange={(e) => update(index, { answer: e.target.value })}
              placeholder="Answer"
              rows={3}
              className="mt-2 w-full resize-y rounded-md border border-gray-300/60 bg-white px-3 py-2 text-sm outline-none transition focus:border-primary"
            />
          </div>
        ))
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={add}
          disabled={disabled}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          Add FAQ
        </button>

        {value.length > 0 && (
          <p className="text-xs text-slate-500">
            {completeCount} of {value.length} will be saved
            {completeCount < value.length ? " — incomplete rows are skipped" : ""}
          </p>
        )}
      </div>
    </div>
  );
}
