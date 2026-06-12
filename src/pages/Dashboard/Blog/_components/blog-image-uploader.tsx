import { usePhotoUploaderMutation } from "@/redux/store/endpoints/public/generalEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Loader2, Upload, X } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

type Props = {
   value?: string;
   onUploaded?: (url: string) => void;
   className?: string;
};
export default function BlogPhotoUploader({ className = "" }: Props) {
   const inputRef = useRef<HTMLInputElement>(null);
   const [image, setImage] = useState<string | null>(null);
   const [uploading, setUploading] = useState(false);
   const [photoUploader] = usePhotoUploaderMutation();

   const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
         setUploading(true);

         const formData = new FormData();
         formData.append("photos", file);

         const res = await photoUploader(formData).unwrap();
         const url = res?.data?.[0];

         if (!url) throw new Error("Upload failed");

         setImage(url);

         await navigator.clipboard.writeText(url);
         showSubmittedData("Image url copied", "success");
      } catch (err: any) {
         showSubmittedData(
            err?.data?.message || err?.message || "Upload failed",
            "error"
         );
      } finally {
         setUploading(false);
         if (inputRef.current) inputRef.current.value = "";
      }
   };

   return (
      <div className={`inline-flex ${className}`}>
         <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleChange}
         />

         <div className="relative">
            <button
               type="button"
               onClick={() => inputRef.current?.click()}
               disabled={uploading}
               className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100"
            >
               {image ? (
                  <img
                     src={image}
                     draggable
                     alt="uploaded"
                     className="h-full w-full object-cover"
                  />
               ) : uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-slate-500" />
               ) : (
                  <Upload className="h-5 w-5 text-slate-400" />
               )}
            </button>

            {image && !uploading && (
               <button
                  type="button"
                  onClick={() => setImage(null)}
                  className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-white hover:bg-red-500"
               >
                  <X className="h-3 w-3" />
               </button>
            )}
         </div>
      </div>
   );
}