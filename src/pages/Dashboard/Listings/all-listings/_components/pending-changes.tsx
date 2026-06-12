import type { ListingItem } from "@/common/listing.interface";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import * as React from "react";
import {
   isChanged,
   normalizePhotos,
   pickBarColor,
   TinyHtml,
   TinyPhotos,
   TinyText,
} from "./listing-format";
import { Section } from "./listing-view-ui";

export type Photo = { url: string; orderNo?: number };
export type PendingChanges = Partial<ListingItem> & { photo_url?: Photo[] };
export type FieldKey = "photo_url" | "business_title" | "business_description";

const FIELD_LABELS: Record<FieldKey, string> = {
   photo_url: "Photos",
   business_title: "Title",
   business_description: "Description",
};

const ALLOWED_FIELDS: FieldKey[] = ["photo_url", "business_title", "business_description"];

type EditLogItem = {
   timestamp?: string;
   field_details?: string;
   changed_fields?: string[];
};

const normalizeFieldKey = (raw: string): FieldKey | null => {
   const v = String(raw || "").trim();
   if ((ALLOWED_FIELDS as string[]).includes(v)) return v as FieldKey;

   if (v === "photos") return "photo_url";
   if (v === "title") return "business_title";
   if (v === "description") return "business_description";

   return null;
};

const getEditedFieldsFromLog = (editLog: unknown): Set<FieldKey> => {
   const set = new Set<FieldKey>();
   const logs = Array.isArray(editLog) ? (editLog as EditLogItem[]) : [];

   for (const item of logs) {
      const fromArray = Array.isArray(item?.changed_fields) ? item.changed_fields : [];
      for (const f of fromArray) {
         const k = normalizeFieldKey(f);
         if (k) set.add(k);
      }
      if (item?.field_details) {
         const k = normalizeFieldKey(item.field_details);
         if (k) set.add(k);
      }
   }

   return set;
};

export function PendingChangesToggleCompare({
   listing,
   defaultOpen = false,
}: {
   listing: ListingItem;
   defaultOpen?: boolean;
}) {
   const pending = (listing as any).pending_changes as PendingChanges | undefined;
   const hasPending = Boolean((listing as any).has_pending_edits && pending);

   const [open, setOpen] = React.useState(defaultOpen);
   const [onlyChanged] = React.useState(true);

   if (!hasPending) return null;

   const editedFields = React.useMemo(
      () => getEditedFieldsFromLog((listing as any).editLog),
      [listing]
   );

   const rows = ALLOWED_FIELDS.map((k) => {
      const cur = (listing as any)[k];
      const pen = (pending as any)[k];
      const changed = editedFields.has(k) || isChanged(k, listing, pending!);

      return { key: k, label: FIELD_LABELS[k], cur, pen, changed };
   });

   const changedCount = editedFields.size;

   const visible = onlyChanged ? rows.filter((r) => editedFields.has(r.key)) : rows;

   return (
      <Section
         title="Pending Changes"
         description={changedCount ? `${changedCount} field(s) updated` : "No updates detected"}
         className="border-dashed border-amber-300/50 bg-amber-50/30"
      >
         <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2">
               <Switch
                  id="showPendingChanges"
                  checked={open}
                  className="data-[state=checked]:bg-primary-50"
                  onCheckedChange={setOpen}
               />
               <Label htmlFor="showPendingChanges" className="text-xs">
                  Show pending changes
               </Label>

               <span className="ml-1 rounded-sm bg-background px-2 py-1 text-[11px] text-muted-foreground border">
                  {changedCount} changed
               </span>
            </div>
         </div>

         {open && (
            <>
               <Separator className="my-3" />
               <div className="space-y-2">
                  {visible.length ? (
                     visible.map((r, idx) => {
                        const accent = pickBarColor(idx);

                        return (
                           <div
                              key={r.key}
                              className="rounded-md border bg-white p-2"
                              style={{ borderLeft: `3px solid ${accent}` }}
                           >
                              <div className="mb-1 flex items-center justify-between gap-2">
                                 <div className="text-xs font-semibold">{r.label}</div>
                              </div>

                              <div className="grid gap-2 md:grid-cols-2">
                                 <div>
                                    <div className="mb-1 text-[10px] text-muted-foreground">Current</div>
                                    {r.key === "photo_url" ? (
                                       <TinyPhotos photos={normalizePhotos(r.cur)} />
                                    ) : r.key === "business_description" ? (
                                       <TinyHtml html={typeof r.cur === "string" ? r.cur : ""} />
                                    ) : (
                                       <TinyText value={r.cur} />
                                    )}
                                 </div>
                                 <div>
                                    <div className="mb-1 text-[10px] text-muted-foreground">Pending</div>
                                    {r.key === "photo_url" ? (
                                       <TinyPhotos photos={normalizePhotos(r.pen)} />
                                    ) : r.key === "business_description" ? (
                                       <TinyHtml html={typeof r.pen === "string" ? r.pen : ""} />
                                    ) : (
                                       <TinyText value={r.pen} />
                                    )}
                                 </div>
                              </div>
                           </div>
                        );
                     })
                  ) : (
                     <div className="rounded-md bg-background/70 p-2 text-xs text-muted-foreground">
                        No changed fields found.
                     </div>
                  )}
               </div>
            </>
         )}
      </Section>
   );
}
