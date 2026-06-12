import type { ChangeEvent } from "react";

interface ImageFieldProps {
   preview: string;
   onChange: (file: File | null) => void;
}

export function ImageField({ preview, onChange }: ImageFieldProps) {
   const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.files?.[0] || null);
   };

   return (
      <div className="space-y-3">
         <label className="flex cursor-pointer items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100">
            <input
               type="file"
               accept="image/*"
               onChange={handleFileChange}
               className="hidden"
            />
            Upload Cover Image
         </label>

         <div className="overflow-hidden rounded-md border border-gray-100 bg-gray-50">
            <div className="flex aspect-[4/3] items-center justify-center p-3">
               {preview ? (
                  <img
                     src={preview}
                     alt="Blog preview"
                     className="h-full w-full object-contain"
                  />
               ) : (
                  <span className="text-xs text-slate-400">No image selected</span>
               )}
            </div>
         </div>
      </div>
   );
}
