import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import type { BlogFaq, BlogStatus } from "@/common/blog.interface";
import {
  applyHeadingIds,
  buildTocFromHtml,
  resolveBlogCoverUrl,
} from "@/utils/blog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  CalendarClock,
  Clock,
  ImageOff,
  Monitor,
  Search,
  Smartphone,
} from "lucide-react";

export interface BlogPreviewData {
  blogTitle: string;
  blogUrl?: string | null;
  description: string;
  coverImg?: string | null;
  category?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string[];
  faqs?: BlogFaq[];
  status?: BlogStatus;
  publishedAt?: string | null;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blog: BlogPreviewData;
}

/** Roughly 200 words a minute, the usual reading-time figure. */
function readingMinutes(html: string) {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function formatWhen(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function BlogPreview({ open, onOpenChange, blog }: Props) {
  const [width, setWidth] = useState<"desktop" | "mobile">("desktop");

  const { html, toc } = useMemo(() => {
    const source = blog.description ?? "";

    /**
     * Sanitised before rendering, even though the author is an admin.
     *
     * Managers can write blogs but have no other access, so a manager storing a
     * <script> and a superadmin opening the preview would run that script in the
     * superadmin's session — a privilege escalation. The body is also raw HTML
     * from an API that accepts whatever is posted to it, so it is not trusted
     * here regardless of who typed it.
     */
    const clean = DOMPurify.sanitize(source, {
      USE_PROFILES: { html: true },
      ADD_ATTR: ["target", "rel", "id"],
      // Form controls are left out deliberately. DOMPurify keeps them by
      // default because they are not unsafe in general, but they have no place
      // in a blog body: rendered inside the dashboard they are a ready-made
      // credential-phishing surface pointed at whoever opens the preview. The
      // public site's own allowlist drops them too, so excluding them also
      // keeps this preview faithful to the published page.
      FORBID_TAGS: ["form", "input", "button", "textarea", "select", "option"],
    });

    // Heading ids are normally written by the server on save. Applying them
    // here means the contents links work in a preview of content that has not
    // been saved yet.
    const entries = buildTocFromHtml(clean);
    return { html: applyHeadingIds(clean, entries), toc: entries };
  }, [blog.description]);

  const cover = resolveBlogCoverUrl(blog.coverImg ?? "");
  const minutes = readingMinutes(blog.description ?? "");
  const searchTitle = blog.metaTitle?.trim() || blog.blogTitle || "Untitled blog";
  const faqs = (blog.faqs ?? []).filter((f) => f.question.trim() && f.answer.trim());

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* DialogContent is a grid. Its rows are declared explicitly because a
          grid item defaults to min-height:auto, which makes it refuse to shrink
          below its content — the body would grow past the dialog instead of
          scrolling. minmax(0,1fr) lets the second row shrink; min-h-0 on the
          scroll pane itself is the other half of the same fix. */}
      <DialogContent className="grid max-h-[92vh] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-5xl">
        {/* pr-14 keeps the view toggle clear of the close button, which Radix
            positions absolutely at top-4 right-4. */}
        <DialogHeader className="flex-row items-center justify-between gap-3 border-b border-slate-200 py-3 pl-5 pr-14">
          <DialogTitle className="text-base">Preview</DialogTitle>

          <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={width === "desktop"}
              onClick={() => setWidth("desktop")}
              className={`h-7 gap-1.5 px-2.5 text-xs ${
                width === "desktop" ? "bg-white shadow-sm" : "text-slate-500"
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={width === "mobile"}
              onClick={() => setWidth("mobile")}
              className={`h-7 gap-1.5 px-2.5 text-xs ${
                width === "mobile" ? "bg-white shadow-sm" : "text-slate-500"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </Button>
          </div>
        </DialogHeader>

        {/* The scroll container, so contents links scroll within the preview.
            min-h-0 is what actually lets it scroll — see the note above. */}
        <div className="min-h-0 overflow-y-auto overscroll-contain bg-[#f4f8fb] px-4 py-6 sm:px-6">
          <div
            className={`mx-auto transition-[max-width] ${
              width === "mobile" ? "max-w-[390px]" : "max-w-[760px]"
            }`}
          >
            {/* ── Status banner ── */}
            {blog.status === "scheduled" && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs leading-5 text-amber-800">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Not published yet — scheduled for{" "}
                  <strong>{formatWhen(blog.publishedAt) || "a future date"}</strong>.
                </span>
              </div>
            )}
            {blog.status === "draft" && (
              <div className="mb-4 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
                Draft — this is not visible on the website.
              </div>
            )}

            <article className="overflow-hidden rounded-lg border border-[#d9e4ec] bg-white">
              {/* ── Cover ── */}
              {cover ? (
                <img
                  src={cover}
                  alt=""
                  className="h-auto max-h-[320px] w-full object-cover"
                />
              ) : (
                <div className="flex h-40 w-full items-center justify-center bg-slate-100 text-slate-400">
                  <ImageOff className="mr-2 h-5 w-5" />
                  <span className="text-sm">No cover image yet</span>
                </div>
              )}

              <div className="p-5 sm:p-8">
                {blog.category && (
                  <span className="inline-flex rounded-full bg-[#eaf4fb] px-3 py-1 text-xs font-semibold text-[#0b6fa8]">
                    {blog.category}
                  </span>
                )}

                <h1 className="mt-3 text-2xl font-extrabold leading-tight text-[#0a2540] sm:text-3xl">
                  {blog.blogTitle || (
                    <span className="text-slate-400">Untitled blog</span>
                  )}
                </h1>

                <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5f6f7f]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {minutes} min read
                  </span>
                  {blog.status === "published" && blog.publishedAt && (
                    <span>Published {formatWhen(blog.publishedAt)}</span>
                  )}
                </p>

                <div className="mt-6">
                  {/* ── Table of contents ── */}
                  {toc.length > 0 && (
                    <nav className="mb-7 rounded-lg border border-[#d9e4ec] bg-[#f8fbfd] p-5">
                      <h2 className="text-lg font-bold text-[#17212b]">
                        Table of Contents
                      </h2>
                      <ul className="mt-3 space-y-2">
                        {toc.map((item) => (
                          <li
                            key={item.id}
                            style={{ marginLeft: (item.level - 1) * 18 }}
                            className="flex items-start gap-2 text-[15px] leading-6"
                          >
                            <span
                              aria-hidden
                              className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#9db3c4]"
                            />
                            <a
                              href={`#${item.id}`}
                              onClick={(e) => {
                                // Default anchor navigation would change the
                                // dashboard's own URL; scrolling the preview
                                // pane directly keeps it self-contained.
                                e.preventDefault();
                                e.currentTarget
                                  .closest("[role='dialog']")
                                  ?.querySelector(`#${CSS.escape(item.id)}`)
                                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
                              }}
                              className="text-[#1b6fb8] underline decoration-[#bcd7ea] underline-offset-2 hover:text-[#0a4f8a]"
                            >
                              {item.text}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  )}

                  {/* ── Body ── */}
                  {html.trim() ? (
                    <div
                      className="blog-preview-prose"
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  ) : (
                    <p className="rounded-md bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                      No content yet. Write something in the editor to see it here.
                    </p>
                  )}

                  {/* ── FAQs ── */}
                  {faqs.length > 0 && (
                    <section className="mt-8 border-t border-[#d9e4ec] pt-7">
                      <h2 className="text-xl font-bold text-[#17212b]">
                        Frequently Asked Questions
                      </h2>
                      <div className="mt-4 flex flex-col gap-3">
                        {faqs.map((faq, i) => (
                          <details
                            key={i}
                            className="group rounded-lg border border-[#d9e4ec] bg-white px-4 py-3.5 open:bg-[#f8fbfd]"
                          >
                            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[15px] font-semibold text-[#17212b] [&::-webkit-details-marker]:hidden">
                              {faq.question}
                              <span
                                aria-hidden
                                className="mt-0.5 shrink-0 text-xl leading-none text-[#5f6f7f] transition-transform group-open:rotate-45"
                              >
                                +
                              </span>
                            </summary>
                            <p className="mt-2.5 whitespace-pre-line text-[15px] leading-7 text-[#4f6173]">
                              {faq.answer}
                            </p>
                          </details>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </article>

            {/* ── Search appearance ── */}
            <div className="mt-5 rounded-lg border border-[#d9e4ec] bg-white p-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Search className="h-3.5 w-3.5" />
                How this looks in search results
              </p>
              <div className="mt-3">
                <p className="truncate text-xs text-[#4d5156]">
                  tolet.city › blog › {blog.blogUrl || "your-blog-url"}
                </p>
                <p className="mt-0.5 truncate text-lg text-[#1a0dab]">{searchTitle}</p>
                <p className="mt-0.5 line-clamp-2 text-sm leading-6 text-[#4d5156]">
                  {blog.metaDescription?.trim() || (
                    <span className="italic text-slate-400">
                      No meta description — Google will pick its own snippet.
                    </span>
                  )}
                </p>
              </div>

              {Boolean(blog.keywords?.length) && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                  {blog.keywords?.map((k) => (
                    <span
                      key={k}
                      className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
