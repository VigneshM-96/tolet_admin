import { useMemo, useState } from "react";

type Business = {
   business_title: string;
   photo_url?: {
      orderNo: number;
      url: string;
   }[] | null;
   photo_urls?: string[];
};

interface Props {
   business: Business;
}

const BusinessPhotos: React.FC<Props> = ({ business }) => {
   const photos = useMemo(() => {
      if (business.photo_url && Array.isArray(business.photo_url) && business.photo_url.length > 0) {
         return [...business.photo_url]
            .sort((a, b) => a.orderNo - b.orderNo)
            .map(item => item.url);
      }

      if (business.photo_urls && business.photo_urls.length > 0) {
         return business.photo_urls;
      }

      return [];
   }, [business.photo_url, business.photo_urls]);

   const [activeIndex, setActiveIndex] = useState(0);

   if (!photos.length) return null;

   const activeSrc = photos[activeIndex] || "/placeholder.svg";
   const hasMultiplePhotos = photos.length > 1;

   return (
      <div className="mt-6">
         {!hasMultiplePhotos ? (
            <div className="w-full max-w-4xl mx-auto">
               <div className="relative rounded-lg overflow-hidden h-80 bg-muted">
                  <img
                     src={activeSrc}
                     alt={business.business_title}
                     className="w-full h-full object-contain"
                  />
               </div>
            </div>
         ) : (
            <div className="flex gap-6 items-start justify-between">
               <div className="flex-1">
                  <div className="relative rounded-lg overflow-hidden h-80 bg-muted">
                     <img
                        src={activeSrc}
                        alt={business.business_title}
                        className="w-full h-full object-contain"
                     />
                  </div>
               </div>

               <div className="basis-20 hidden sm:block">
                  <div className="flex flex-col gap-4">
                     {photos.map((src, idx) => (
                        <button
                           key={src}
                           type="button"
                           onClick={() => setActiveIndex(idx)}
                           className={`relative h-16 w-16 rounded-md overflow-hidden border-2 transition-all
                              ${idx === activeIndex
                                 ? "border-primary ring-4 ring-primary/30 scale-105"
                                 : "border-border hover:border-primary/60"
                              }`}
                        >
                           <img
                              src={src}
                              alt={`Thumbnail ${idx + 1}`}
                              className="w-full h-full object-cover"
                           />
                        </button>
                     ))}
                  </div>
               </div>
            </div>
         )}

         {hasMultiplePhotos && (
            <div className="flex justify-center gap-2 mt-4 sm:hidden">
               {photos.map((_, idx) => (
                  <button
                     key={idx}
                     onClick={() => setActiveIndex(idx)}
                     className={`w-2 h-2 rounded-full transition ${idx === activeIndex ? "bg-primary w-8" : "bg-gray-300"
                        }`}
                  />
               ))}
            </div>
         )}
      </div>
   );
};

export default BusinessPhotos;