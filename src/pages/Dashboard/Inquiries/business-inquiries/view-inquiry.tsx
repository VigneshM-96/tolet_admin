import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBusinessInquiryByIdQuery } from "@/redux/store/endpoints/businessInquiryEndpoints";
import { Calendar, Mail, MapPin, MessageSquare, Phone, User } from "lucide-react";
import * as React from "react";

type Props = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   id?: string | null;
};

type Person = {
   first_name?: string;
   last_name?: string;
   email?: string;
   avatar_url?: string | null;
   business_name?: string | null;
   phone?: string | null;
   status?: string | null;
};

type BusinessInquiryById = {
   id: string;
   email?: string | null;
   message?: string | null;
   name?: string | null;
   mobile?: string | null;
   preferred_location?: string | null;
   created_at?: string | null;
   updated_at?: string | null;
   sender?: Person;
   receiver?: Person;
};

const dash = (v?: string | null) => (v?.trim() ? v.trim() : "—");

const fullName = (p?: Person) => dash(`${p?.first_name ?? ""} ${p?.last_name ?? ""}`.trim());

const fmtDate = (v?: string | null) => {
   if (!v) return "—";
   const d = new Date(v);
   return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
};

const linkValue = (type: "mailto" | "tel", value?: string | null) =>
   value?.trim() ? (
      <a className="underline underline-offset-2" href={`${type}:${value}`}>
         {value}
      </a>
   ) : (
      "—"
   );

const Card = ({ title, children }: { title?: string; children: React.ReactNode }) => (
   <div className="rounded-lg border bg-muted/10 p-4">
      {title ? <div className="mb-2 text-xs font-semibold text-muted-foreground">{title}</div> : null}
      {children}
   </div>
);

const InfoRow = ({
   icon: Icon,
   label,
   value,
}: {
   icon: React.ElementType;
   label: string;
   value?: React.ReactNode;
}) => (
   <div className="grid grid-cols-12 items-start gap-3 py-1.5">
      <div className="col-span-4 flex items-center gap-2 text-xs text-muted-foreground">
         <Icon className="h-4 w-4" />
         <span>{label}</span>
      </div>
      <div className="col-span-8 text-sm font-medium break-words">{value ?? "—"}</div>
   </div>
);

const StatusPill = ({ status }: { status?: string | null }) =>
   status ? (
      <span className="shrink-0 rounded border bg-muted/20 px-1.5 py-0.5 text-[10px] leading-3 text-muted-foreground">
         {status}
      </span>
   ) : null;

const PersonLine = ({ person }: { person?: Person }) => {
   const title = person?.business_name?.trim() ? person.business_name : fullName(person);

   return (
      <div className="flex items-center gap-3">
         {person?.avatar_url ? (
            <img
               src={person.avatar_url}
               alt="Avatar"
               className="h-9 w-9 rounded-full border object-cover"
            />
         ) : (
            <div className="h-9 w-9 rounded-full border bg-muted/40" />
         )}

         <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
               <div className="truncate text-sm font-semibold">{title}</div>
               <StatusPill status={person?.status} />
            </div>
            <div className="truncate text-xs text-muted-foreground">{dash(person?.email)}</div>
         </div>
      </div>
   );
};

const LoadingBlock = () => (
   <div className="space-y-4">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-24 w-full rounded-lg" />
      <Skeleton className="h-28 w-full rounded-lg" />
   </div>
);

const ErrorBlock = ({
   onRetry,
   onClose,
}: {
   onRetry: () => void;
   onClose: () => void;
}) => (
   <div className="rounded-lg border bg-muted/20 p-5 space-y-3">
      <div className="text-sm font-medium">Failed to load inquiry details.</div>
      <div className="text-sm text-muted-foreground">Please try again.</div>
      <div className="flex gap-2">
         <Button variant="outline" onClick={onRetry}>
            Retry
         </Button>
         <Button variant="ghost" onClick={onClose}>
            Close
         </Button>
      </div>
   </div>
);

export default function InquiryViewModal({ open, onOpenChange, id }: Props) {
   const queryId = id ? String(id) : "";
   const skip = !open || !id;

   const { data: res, isLoading, isFetching, isError, refetch } =
      useGetBusinessInquiryByIdQuery({ id: queryId }, { skip });

   const inquiry: BusinessInquiryById | undefined = res?.data;
   const loading = isLoading || isFetching;

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:min-w-5xl sm:max-w-5xl p-0">
            <DialogHeader className="border-b px-6 py-4">
               <div className="space-y-1">
                  <DialogTitle>Inquiry Details</DialogTitle>
                  <div className="text-sm text-muted-foreground">
                     View sender/receiver and inquiry message.
                  </div>
               </div>
            </DialogHeader>

            <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
               {loading ? <LoadingBlock /> : null}

               {!loading && isError ? (
                  <ErrorBlock
                     onRetry={() => refetch()}
                     onClose={() => onOpenChange(false)}
                  />
               ) : null}

               {!loading && !isError && inquiry ? (
                  <div className="space-y-4">
                     <Card>
                        <div className="grid gap-4 md:grid-cols-2">
                           <div className="space-y-2">
                              <div className="text-xs font-semibold text-muted-foreground">Sender</div>
                              <PersonLine person={inquiry.sender} />
                           </div>
                           <div className="space-y-2">
                              <div className="text-xs font-semibold text-muted-foreground">Receiver</div>
                              <PersonLine person={inquiry.receiver} />
                           </div>
                        </div>
                     </Card>

                     <Card title="Inquiry">
                        <InfoRow icon={User} label="Name" value={dash(inquiry.name)} />
                        <InfoRow icon={Mail} label="Email" value={linkValue("mailto", inquiry.email)} />
                        <InfoRow icon={Phone} label="Mobile" value={linkValue("tel", inquiry.mobile)} />
                        <InfoRow icon={MapPin} label="Preferred Location" value={dash(inquiry.preferred_location)} />

                        <Separator className="my-2" />

                        <InfoRow icon={Calendar} label="Created" value={fmtDate(inquiry.created_at)} />
                        <InfoRow icon={Calendar} label="Updated" value={fmtDate(inquiry.updated_at)} />
                     </Card>

                     <Card>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                           <MessageSquare className="h-4 w-4" />
                           Message
                        </div>
                        <div className="text-sm whitespace-pre-wrap leading-relaxed">
                           {dash(inquiry.message)}
                        </div>
                     </Card>
                  </div>
               ) : null}

               {!loading && !isError && !inquiry ? (
                  <div className="rounded-lg border bg-muted/10 p-5 text-sm text-muted-foreground">
                     No inquiry data found.
                  </div>
               ) : null}
            </div>
         </DialogContent>
      </Dialog>
   );
}
