import type { BlogItem } from "@/common/blog.interface";

const apiBase = import.meta.env.VITE_PUBLIC_ADMIN_API_KEY || "";

export function resolveBlogCoverUrl(coverImg?: string | null): string {
  if (!coverImg) return "";
  if (/^https?:\/\//i.test(coverImg)) return coverImg;

  const origin = apiBase.replace(/\/api\/?$/, "");
  const path = coverImg.startsWith("/") ? coverImg : `/${coverImg}`;
  return `${origin}${path}`;
}

export function normalizeBlogItem(raw: Record<string, unknown>): BlogItem {
  return {
    id: String(raw._id ?? raw.id ?? ""),
    // Blogs written before scheduling existed have no status field; they are
    // live, so they read as published rather than as drafts.
    status: (raw.status as BlogItem["status"] | undefined) ?? "published",
    publishedAt: (raw.publishedAt as string | null | undefined) ?? null,
    blogTitle: String(raw.blogTitle ?? ""),
    blogUrl: (raw.blogUrl as string | null | undefined) ?? null,
    metaTitle: (raw.metaTitle as string | null | undefined) ?? null,
    metaDescription: (raw.metaDescription as string | null | undefined) ?? null,
    // Blogs saved before these fields existed come back without them, so each
    // falls back to an empty list rather than undefined.
    keywords: Array.isArray(raw.keywords) ? (raw.keywords as string[]) : [],
    category: (raw.category as string | null | undefined) ?? null,
    faqs: Array.isArray(raw.faqs) ? (raw.faqs as BlogItem["faqs"]) : [],
    tableOfContents: Array.isArray(raw.tableOfContents)
      ? (raw.tableOfContents as BlogItem["tableOfContents"])
      : [],
    description: String(raw.description ?? ""),
    coverImg: String(raw.coverImg ?? ""),
    createdAt: String(raw.createdAt ?? ""),
    updatedAt: String(raw.updatedAt ?? ""),
  };
}

export function toPaginationMeta(pagination: {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}) {
  return {
    total: pagination.total,
    page: pagination.page,
    limit: pagination.limit,
    pages: pagination.totalPages,
    has_next: pagination.page < pagination.totalPages,
    has_prev: pagination.page > 1,
  };
}

/**
 * "YYYY-MM-DDTHH:mm" in the browser's own timezone, which is the only format a
 * datetime-local input accepts. Built from the local getters rather than
 * toISOString(), which would shift the value to UTC and show a different time
 * from the one that was picked.
 */
export function toLocalInputValue(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

/** A few minutes ahead, used as a datetime input's floor and default value. */
export function defaultScheduleValue(minutesAhead = 60): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + minutesAhead, 0, 0);
  return toLocalInputValue(d.toISOString());
}

export type BlogTocEntry = { id: string; text: string; level: number };

/**
 * Work out the table of contents a blog body will produce.
 *
 * Mirrors the rules the server applies on save (blog.toc.js): at least two
 * headings, the shallowest level used counts as the top level, one level below
 * that is included, author-set ids are kept, and duplicates are suffixed. The
 * server remains the authority — this exists so the admin can see the outline
 * before saving, and so the preview can render working anchors for content
 * that has not been saved yet.
 */
export function buildTocFromHtml(html: string): BlogTocEntry[] {
  if (!html?.trim()) return [];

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

/**
 * Apply the same heading ids the server would, so contents links work in a
 * preview of content that has not been saved yet.
 */
export function applyHeadingIds(html: string, toc: BlogTocEntry[]): string {
  if (!html?.trim() || !toc.length) return html;

  const doc = new DOMParser().parseFromString(html, "text/html");
  const headings = Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6")).filter(
    (el) => (el.textContent ?? "").trim(),
  );

  const minLevel = Math.min(
    ...headings.map((el) => Number(el.tagName.slice(1))),
  );

  let cursor = 0;
  for (const el of headings) {
    if (Number(el.tagName.slice(1)) > minLevel + 1) continue;
    const entry = toc[cursor];
    cursor += 1;
    if (entry && !el.getAttribute("id")) el.setAttribute("id", entry.id);
  }

  return doc.body.innerHTML;
}
