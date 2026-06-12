import type { ListingItem } from "@/common/listing.interface";
import { MiniNotePreview } from "@/components/mini-note-preview";
import { Rows, Section } from "./listing-view-ui";
import { formatText } from "./listing-format";

export function UserProfileSection({ listing }: { listing: ListingItem }) {
   const user = listing.user;
   if (!user) return null;

   return (
      <Section title="User Profile" description="Owner information">
         <div className="grid gap-4 md:grid-cols-[120px_1fr]">
            <div className="rounded-xl bg-muted/40 overflow-hidden">
               <div className="aspect-square bg-muted">
                  {user.avatar_url ? (
                     <img
                        src={user.avatar_url}
                        alt="User avatar"
                        className="h-full w-full object-cover"
                        loading="lazy"
                     />
                  ) : (
                     <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                        No avatar
                     </div>
                  )}
               </div>
            </div>

            <div className="space-y-3">
               <Rows
                  rows={[
                     { label: "Name", value: `${user.first_name} ${user.last_name}` },
                     { label: "Email", value: user.email },
                     { label: "Phone", value: user.phone },
                     { label: "Business Name", value: formatText(user.business_name) },
                     { label: "Address", value: formatText(user.address) },
                     { label: "Website", value: formatText(user.website) },
                     { label: "Video Link", value: formatText(user.vid_link) },
                     {
                        label: "Active",
                        value: user.is_active === "true" ? "Yes" : "No",
                     },
                  ]}
               />

               {user.summary ? (
                  <div className="space-y-2">
                     <div className="text-xs text-muted-foreground">Summary</div>
                     <div className="rounded-xl bg-background/70 p-3 text-sm leading-relaxed whitespace-pre-wrap">
                        {user.summary}
                     </div>
                  </div>
               ) : null}

               {user.specialties ? (
                  <div className="space-y-2">
                     <div className="text-xs text-muted-foreground">Specialties</div>
                     <div className="rounded-xl bg-background/70 p-3 text-sm leading-relaxed whitespace-pre-wrap">
                        <MiniNotePreview
                           html={user.specialties}
                           className="w-full max-w-full"
                        />
                     </div>
                  </div>
               ) : null}
            </div>
         </div>
      </Section>
   );
}
