import { MiniNotePreview } from "@/components/mini-note-preview";
import type { FieldKey, PendingChanges, Photo } from "./pending-changes";
import type { ListingItem } from "@/common/listing.interface";

export const formatText = (value?: unknown) => {
  if (value === null || value === undefined) return "-";
  const s = String(value);
  return s.trim() ? s : "-";
};

export const formatNumber = (value?: unknown) => {
  if (value === null || value === undefined) return "-";
  const n = typeof value === "number" ? value : Number(String(value));
  if (Number.isNaN(n)) return String(value);
  return n.toLocaleString();
};

export const formatMoney = (value?: unknown) => {
  if (value === null || value === undefined) return "-";
  const n =
    typeof value === "number"
      ? value
      : Number(String(value).replace(/[^0-9.-]+/g, ""));
  if (Number.isNaN(n)) return String(value);
  return n.toLocaleString();
};

export const formatDateTime = (iso?: string) => {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
};

export const BAR_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#f97316",
];
export const pickBarColor = (index: number) =>
  BAR_COLORS[((index % BAR_COLORS.length) + BAR_COLORS.length) % BAR_COLORS.length];


export function normalizePhotos(v: unknown): Photo[] {
   if (!Array.isArray(v)) return [];
   return v
      .filter(Boolean)
      .map((x) => ({
         url: String((x as any).url ?? ""),
         orderNo: typeof (x as any).orderNo === "number" ? (x as any).orderNo : undefined,
      }))
      .filter((x) => x.url)
      .sort((a, b) => (a.orderNo ?? 0) - (b.orderNo ?? 0));
}

export function isSameText(a: unknown, b: unknown) {
   const sa = a === null || a === undefined ? "" : String(a).trim();
   const sb = b === null || b === undefined ? "" : String(b).trim();
   return sa === sb;
}

export function isSamePhotos(a: unknown, b: unknown) {
   const pa = normalizePhotos(a);
   const pb = normalizePhotos(b);
   if (pa.length !== pb.length) return false;
   for (let i = 0; i < pa.length; i++) {
      if (pa[i]?.url !== pb[i]?.url) return false;
      if ((pa[i]?.orderNo ?? i) !== (pb[i]?.orderNo ?? i)) return false;
   }
   return true;
}

export function isChanged(key: FieldKey, listing: ListingItem, pending: PendingChanges) {
   const cur = (listing as any)[key];
   const pen = (pending as any)[key];
   return key === "photo_url" ? !isSamePhotos(cur, pen) : !isSameText(cur, pen);
}

export function TinyText({ value }: { value: unknown }) {
   return (
      <div className="rounded-md bg-background/70 p-2 text-xs leading-relaxed whitespace-pre-wrap break-words">
         {formatText(value)}
      </div>
   );
}

export function TinyHtml({ html }: { html?: string }) {
   return (
      <div className="rounded-md bg-background/70 p-2 text-xs leading-relaxed">
         {html ? (
            <MiniNotePreview html={html} className="w-full max-w-full" />
         ) : (
            <span className="text-muted-foreground">-</span>
         )}
      </div>
   );
}

export function TinyPhotos({ photos }: { photos: Photo[] }) {
   if (!photos.length) {
      return (
         <div className="rounded-md bg-background/70 p-2 text-xs text-muted-foreground">
            -
         </div>
      );
   }

   return (
      <div className="grid grid-cols-3 gap-1.5">
         {photos.slice(0, 6).map((p, i) => (
            <div key={`${p.url}-${i}`} className="overflow-hidden rounded-md border bg-background">
               <div className="aspect-video bg-muted">
                  <img
                     src={p.url}
                     alt={`Photo ${i + 1}`}
                     className="h-full w-full object-cover"
                     loading="lazy"
                  />
               </div>
            </div>
         ))}
      </div>
   );
}