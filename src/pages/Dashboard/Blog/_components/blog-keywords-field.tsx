import { X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
};

/**
 * Keyword entry as removable chips.
 *
 * Enter or comma commits the current word; Backspace on an empty input removes
 * the last chip. Pasting a comma-separated list adds them all at once, which is
 * how keyword lists usually arrive.
 */
export default function BlogKeywordsField({ value, onChange, disabled }: Props) {
  const [draft, setDraft] = useState("");

  const addKeywords = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    if (!incoming.length) return;

    const existing = new Set(value.map((k) => k.toLowerCase()));
    const next = [...value];
    for (const keyword of incoming) {
      if (existing.has(keyword.toLowerCase())) continue;
      existing.add(keyword.toLowerCase());
      next.push(keyword);
    }

    onChange(next);
    setDraft("");
  };

  const removeAt = (index: number) =>
    onChange(value.filter((_, i) => i !== index));

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      // Enter would otherwise submit the surrounding blog form.
      e.preventDefault();
      addKeywords(draft);
      return;
    }
    if (e.key === "Backspace" && !draft && value.length) {
      removeAt(value.length - 1);
    }
  };

  return (
    <div
      className={`flex min-h-11 flex-wrap items-center gap-2 rounded-md border border-gray-300/60 bg-white px-3 py-2 shadow-xs transition focus-within:border-primary ${
        disabled ? "opacity-60" : ""
      }`}
    >
      {value.map((keyword, index) => (
        <span
          key={`${keyword}-${index}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 py-1 pl-2.5 pr-1 text-sm text-slate-700"
        >
          {keyword}
          <button
            type="button"
            onClick={() => removeAt(index)}
            disabled={disabled}
            aria-label={`Remove keyword ${keyword}`}
            className="rounded p-0.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}

      <input
        type="text"
        value={draft}
        disabled={disabled}
        onChange={(e) => {
          // A pasted "a, b, c" is committed immediately rather than waiting for
          // Enter, which is how most keyword lists get entered.
          if (e.target.value.includes(",")) addKeywords(e.target.value);
          else setDraft(e.target.value);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => addKeywords(draft)}
        placeholder={value.length ? "Add another…" : "Type a keyword and press Enter"}
        className="h-7 min-w-[180px] flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
      />
    </div>
  );
}
