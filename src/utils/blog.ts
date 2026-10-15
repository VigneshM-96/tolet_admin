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
