import { useMemo } from "react";
import { ListTree } from "lucide-react";

type Props = {
  html: string;
};

type TocEntry = { id: string; text: string; level: number };

/**
 * Preview of the table of contents that will be generated for this blog.
 *
 * The server regenerates the real list on save (see blog.toc.js) and is the
 * authority — this only exists so an author can see the outline while writing,
 * and to make it obvious that headings in the body are what drive it. The rules
 * mirrored here are: at least two headings, the shallowest level used counts as
 * the top level, and one level below that is included.
 */
function previewToc(html: string): TocEntry[] {
  if (!html?.trim()) return [];

  // DOMParser rather than a regex: this runs in the browser, where parsing the
  // markup properly is free and handles whatever the editor produced.
  const doc = new DOMParser().parseFromString(html, "text/html");
  const headings = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6"))
    .map((el) => ({
      level: Number(el.tagName.slice(1)),
      text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
      existingId: el.getAttribute("id")?.trim() || null,
    }))
    .filter((h) => h.text);

  if (headings.length < 2) return [];

  const minLevel = Math.min(...headings.map((h) => h.level));
  const included = headings.filter((h) => h.level <= minLevel + 1);
  if (included.length < 2) return [];

  const used = new Set<string>();
  for (const h of included) if (h.existingId) used.add(h.existingId);

  return included.map((h, index) => {
    if (h.existingId) {
      return { id: h.existingId, text: h.text, level: h.level - minLevel + 1 };
    }

    const seed =
      h.text
        .toLowerCase()
        .replace(/['"]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80) || `section-${index + 1}`;

    let candidate = seed;
    let n = 2;
    while (used.has(candidate)) {
      candidate = `${seed}-${n}`;
      n += 1;
    }
    used.add(candidate);

    return { id: candidate, text: h.text, level: h.level - minLevel + 1 };
  });
}

export default function BlogTocPreview({ html }: Props) {
  const entries = useMemo(() => previewToc(html), [html]);

  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-start gap-2">
        <ListTree className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <div>
          <p className="text-sm font-medium text-slate-800">Table of Contents</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Generated automatically from the headings in your content.
          </p>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="mt-3 rounded-md bg-slate-50 px-3 py-2.5 text-xs leading-5 text-slate-500">
          Add at least two headings (H2, H3…) to your content and they will
          appear here as a clickable contents list on the published blog.
        </p>
      ) : (
        <>
          <ol className="mt-3 space-y-1.5">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="text-sm text-slate-700"
                style={{ paddingLeft: (entry.level - 1) * 14 }}
              >
                <span className="text-slate-400">
                  {entry.level === 1 ? "•" : "–"}
                </span>{" "}
                {entry.text}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-slate-400">
            {entries.length} link{entries.length === 1 ? "" : "s"} · saved when you
            publish
          </p>
        </>
      )}
    </div>
  );
}
