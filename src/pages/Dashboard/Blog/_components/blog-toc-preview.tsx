import { useMemo } from "react";
import { buildTocFromHtml } from "@/utils/blog";
import { ListTree } from "lucide-react";

type Props = {
  html: string;
};

export default function BlogTocPreview({ html }: Props) {
  const entries = useMemo(() => buildTocFromHtml(html), [html]);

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
