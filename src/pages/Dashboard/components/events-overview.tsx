import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, Mail, Plus, Inbox } from "lucide-react";
import { useGetContactListingStatsQuery } from "@/redux/store/endpoints/dashboardEndpoints";

export function EnquiriesOverview() {
   const {
      data: response,
      isLoading,
      isError,
   } = useGetContactListingStatsQuery();

   const data = response?.data;

   return (
      <div className="space-y-4">
         <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-primary-200">Overview</h2>
         </div>

         <Card className="bg-secondary/10">
            <CardContent className="p-0">
               {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                     {[...Array(4)].map((_, i) => (
                        <div
                           key={i}
                           className="flex items-center justify-between p-5 bg-gray-50 rounded-xl"
                        >
                           <div className="space-y-3">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-10 w-20" />
                              {i === 0 && <Skeleton className="h-6 w-28 mt-3" />}
                           </div>
                           {i !== 0 && <Skeleton className="h-12 w-12 rounded-full" />}
                        </div>
                     ))}
                  </div>
               ) : isError ? (
                  <div className="text-center py-10 text-muted-foreground">
                     Failed to load enquiries overview.
                  </div>
               ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
                     <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl">
                        <div>
                           <p className="text-sm text-gray-600 mb-1">Brokers Listing</p>
                           <p className="text-3xl font-bold text-gray-900">
                                    {data?.totalBrokersListing ?? 0}
                           </p>
                           <div className="flex items-center gap-2 mt-3">
                              <Badge
                                 variant="secondary"
                                 className="bg-green-100 text-green-800 hover:bg-green-100"
                              >
                                 <MessageSquare className="w-3 h-3 mr-1" />
                                       {data?.todayBrokersListing} New Today
                              </Badge>
                           </div>
                        </div>
                     </div>

                     <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl">
                        <div>
                           <p className="text-sm text-gray-600 mb-1">Contact us Messages</p>
                           <p className="text-3xl font-bold text-gray-900">
                                    {data?.totalContacts ?? 0}
                           </p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-full">
                           <Mail className="w-6 h-6 text-blue-600" />
                        </div>
                     </div>

                     {/* New Enquiries - Private Seller */}
                     <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl">
                        <div>
                           <p className="text-sm text-gray-600 mb-1">Private Seller Listings</p>
                           <p className="text-2xl font-bold text-gray-900">
                                    {data?.totalPrivateSellerListing ?? 0}
                           </p>
                           <div className="flex items-center gap-2 mt-3">
                              <Badge
                                 variant="secondary"
                                 className="bg-green-100 text-green-800 hover:bg-green-100"
                              >
                                 <MessageSquare className="w-3 h-3 mr-1" />
                                       {data?.todayPrivateSellerListing} New Today
                              </Badge>
                           </div>                        </div>
                        <div className="bg-green-100 p-3 rounded-full">
                           <Plus className="w-6 h-6 text-green-600" />
                        </div>
                     </div>

                     {/* Unread Messages */}
                     <div className="flex items-center justify-between p-5 bg-gray-50 rounded-xl">
                        <div>
                           <p className="text-sm text-gray-600 mb-1">Unread Messages</p>
                                 <p className="text-2xl font-bold text-gray-900">{data?.unreadMsg ?? 0}</p>
                        </div>
                        <div className="bg-orange-100 p-3 rounded-full">
                           <Inbox className="w-6 h-6 text-orange-600" />
                        </div>
                     </div>
                  </div>
               )}
            </CardContent>
         </Card>
      </div>
   );
}