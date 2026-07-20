import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetUserByIdQuery } from "@/redux/store/endpoints/usersEndpoints";
import type { UserDetails } from "@/common/user.interface";

type Props = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   id?: string | null;
};

const InfoRow = ({ label, value }: { label: string; value?: React.ReactNode }) => (
   <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 sm:gap-3 py-2">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="col-span-2 text-sm font-medium break-words">{value ?? "-"}</div>
   </div>
);

export default function UserViewModal({ open, onOpenChange, id }: Props) {
   const {
      data: res,
      isLoading,
      isFetching,
      isError,
      refetch,
   } = useGetUserByIdQuery(
      { id: String(id) },
      { skip: !open || !id }
   );

   const user: UserDetails | undefined = res?.data;
   const loading = isLoading || isFetching;

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:min-w-4xl sm:max-w-4xl p-0">
            <DialogHeader className="px-6 py-4 border-b">
               <DialogTitle>User Details</DialogTitle>
            </DialogHeader>

            <div className="max-h-[75vh] overflow-y-auto">
               <div className="px-6 py-5 space-y-6">
                  {loading && (
                     <div className="space-y-4">
                        <div className="flex items-center gap-4">
                           <Skeleton className="h-12 w-12 rounded-full" />
                           <div className="space-y-2">
                              <Skeleton className="h-4 w-48" />
                              <Skeleton className="h-3 w-64" />
                           </div>
                        </div>
                        <Skeleton className="h-40 w-full rounded-lg" />
                        <Skeleton className="h-40 w-full rounded-lg" />
                     </div>
                  )}

                  {!loading && isError && (
                     <div className="rounded-lg border p-6 space-y-3">
                        <div className="text-sm font-medium">Failed to load user details.</div>
                        <div className="text-sm text-muted-foreground">
                           Please try again.
                        </div>
                        <div className="flex gap-2">
                           <Button variant="outline" onClick={() => refetch()}>
                              Retry
                           </Button>
                           <Button variant="ghost" onClick={() => onOpenChange(false)}>
                              Close
                           </Button>
                        </div>
                     </div>
                  )}

                  {!loading && !isError && user && (
                     <>
                        {/* Top */}
                        <div className="flex items-start justify-between gap-4">
                           <div className="flex items-center gap-4">
                              <Avatar className="h-12 w-12 border">
                                 <AvatarImage src={user.avatar_url ?? undefined} />
                                 <AvatarFallback>
                                    {(user.first_name?.[0] ?? "U").toUpperCase()}
                                    {(user.last_name?.[0] ?? "").toUpperCase()}
                                 </AvatarFallback>
                              </Avatar>

                              <div className="space-y-1">
                                 <div className="flex flex-wrap items-center gap-2">
                                    <div className="text-base font-semibold">
                                       {user.first_name} {user.last_name}
                                    </div>
                                    <Badge variant="secondary">{user.user_type}</Badge>
                                    <Badge 
                                       variant="outline"
                                       className={
                                          user.status === "active" ? "bg-green-100 text-green-800 border-green-200" :
                                          user.status === "dormant" ? "bg-yellow-100 text-yellow-800 border-yellow-200" :
                                          user.status === "inactive" ? "bg-red-100 text-red-800 border-red-200" :
                                          "bg-blue-100 text-blue-800 border-blue-200"
                                       }
                                    >
                                       {user.status === "active" ? "Active" :
                                        user.status === "dormant" ? "Dormant" :
                                        user.status === "inactive" ? "Inactive" :
                                        user.status === "new" ? "New" :
                                        (user.is_active === "true" ? "Active" : "Inactive")}
                                    </Badge>
                                 </div>
                                 <div className="text-sm text-muted-foreground">{user.email}</div>
                              </div>
                           </div>
                        </div>

                        <Separator />

                        <div className="rounded-lg bg-primary/2 border p-4">
                           <div className="text-sm font-semibold mb-3">Profile</div>
                           <InfoRow label="User ID" value={user.id} />
                           <InfoRow label="Email" value={user.email} />
                           <InfoRow label="Phone" value={user.phone ?? "-"} />
                           <InfoRow label="Created At" value={user.created_at} />
                           <InfoRow label="Updated At" value={user.updated_at} />
                           <InfoRow label="Listings Count" value={user.listings_count} />
                        </div>

                        <div className="rounded-lg bg-primary/2 border p-4">
                           <div className="text-sm font-semibold mb-3">Business</div>
                           <InfoRow label="Business Name" value={user.business_name ?? "-"} />
                           <InfoRow label="Website" value={user.website ?? "-"} />
                           <InfoRow label="Address" value={user.address ?? "-"} />
                           <InfoRow label="Locations Serviced" value={user.locations_serviced ?? "-"} />
                           <InfoRow label="Video Link" value={user.vid_link ?? "-"} />
                        </div>

                        <div className="rounded-lg bg-primary/2 border p-4">
                           <div className="text-sm font-semibold mb-3">Summary</div>
                           <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                              {user.summary ?? "-"}
                           </div>
                        </div>

                        <div className="rounded-lg bg-primary/2 border p-4">
                           <div className="text-sm font-semibold mb-3">
                              Agents ({user.agents?.length ?? 0})
                           </div>

                           {user.agents?.length ? (
                              <div className="space-y-3">
                                 {user.agents.map((a) => (
                                    <div key={a.id} className="rounded-md bg-primary/2 p-3">
                                       <div className="flex items-center justify-between gap-3">
                                          <div className="font-medium text-sm">{a.name}</div>
                                          <Badge variant="secondary">{a.designation}</Badge>
                                       </div>

                                       <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                          <div>Email: {a.email}</div>
                                          <div>Phone: {a.phone}</div>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           ) : (
                              <div className="text-sm text-muted-foreground">No agents found.</div>
                           )}
                        </div>
                     </>
                  )}

                  {!loading && !isError && !user && (
                     <div className="rounded-lg border p-6 text-sm text-muted-foreground">
                        No user data found.
                     </div>
                  )}
               </div>
            </div>
         </DialogContent>
      </Dialog>
   );
}
