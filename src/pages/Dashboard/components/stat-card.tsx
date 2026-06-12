import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

type StatCardProps = {
   title: string;
   value?: number;
   icon: React.ReactNode;
   isLoading?: boolean;
   error?: unknown;
};

export function StatCard({ title, value = 0, icon, isLoading, error }: StatCardProps) {
   return (
      <Card className="rounded-md bg-primary-950 transition p-4 shadow-xs">
         <CardHeader className="pb-2 flex items-start justify-between gap-3 p-0">
            <CardTitle className="text-base font-medium text-primary-200 leading-snug line-clamp-2">
               {title}
            </CardTitle>

            <div className="h-10 w-10 shrink-0 grid place-items-center rounded-lg bg-primary-900">
               <div className="text-primary-300">{icon}</div>
            </div>
         </CardHeader>

         <CardContent className="pt-3 p-0">
            {isLoading ? (
               <Skeleton className="h-7 w-20 bg-primary-800" />
            ) : error ? (
               <p className="text-red-400 font-semibold">Error</p>
            ) : (
               <div className="text-3xl font-bold text-primary-100 leading-none tabular-nums">
                  {value}
               </div>
            )}
         </CardContent>
      </Card>
   );
}
