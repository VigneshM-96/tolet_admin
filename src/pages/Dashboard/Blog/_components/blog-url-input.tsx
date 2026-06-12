import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLazyCheckBlogUrlAvailabilityQuery } from "@/redux/store/endpoints/blogEndpoints";

interface BlogUrlFieldProps {
   url: string;
   setUrl: (value: string) => void;
   placeholder?: string;
   disabled?: boolean;
   currentUrl?: string;
   onAvailabilityChange?: (isAvailable: boolean) => void;
   onCheckingChange?: (isChecking: boolean) => void;
   onValidityChange?: (isValid: boolean) => void;
}

function normalizeSlug(value: string) {
   return value
      .toLowerCase()
      .trim()
      .replace(/['"]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
}

function isValidSlug(value: string) {
   return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export default function BlogUrlField({
   url,
   setUrl,
   placeholder = "enter-blog-url",
   disabled = false,
   currentUrl,
   onAvailabilityChange,
   onCheckingChange,
   onValidityChange,
}: BlogUrlFieldProps) {
   const [debouncedUrl, setDebouncedUrl] = useState(url);
   const [checkUrl, { data, isFetching }] = useLazyCheckBlogUrlAvailabilityQuery();



   const normalizedCurrentUrl = useMemo(
      () => (currentUrl ? normalizeSlug(currentUrl) : ""),
      [currentUrl],
   );

   const normalizedUrl = useMemo(() => normalizeSlug(url), [url]);

   useEffect(() => {
      const timer = setTimeout(() => {
         setDebouncedUrl(normalizedUrl);
      }, 400);

      return () => clearTimeout(timer);
   }, [normalizedUrl]);

   const sameAsCurrent =
      !!normalizedCurrentUrl && normalizedUrl === normalizedCurrentUrl;

   const invalidFormat = !!url && !isValidSlug(normalizedUrl);

   useEffect(() => {
      onCheckingChange?.(isFetching);
   }, [isFetching, onCheckingChange]);

   useEffect(() => {
      onValidityChange?.(!invalidFormat);
   }, [invalidFormat, onValidityChange]);

   useEffect(() => {
      const value = debouncedUrl;

      if (!value) return;

      if (!value) {
         onAvailabilityChange?.(false);
         return;
      }

      if (invalidFormat) {
         onAvailabilityChange?.(false);
         return;
      }

      if (sameAsCurrent) {
         onAvailabilityChange?.(true);
         return;
      }

      checkUrl({ url: value });
   }, [
      debouncedUrl,
      invalidFormat,
      sameAsCurrent,
      checkUrl,
      onAvailabilityChange,
   ]);

   const isDuplicate = data?.exists === true && !sameAsCurrent;
   const isAvailable =
      !!normalizedUrl &&
      !invalidFormat &&
      !isDuplicate &&
      !isFetching &&
      (sameAsCurrent || data?.exists === false);

   useEffect(() => {
      onAvailabilityChange?.(!!isAvailable);
   }, [isAvailable, onAvailabilityChange]);

   const helperText = !url
      ? "Use a unique, SEO-friendly blog URL."
      : invalidFormat
         ? "Use lowercase letters, numbers, and hyphens only."
         : isDuplicate
            ? "This URL is already in use."
            : isAvailable
               ? "This URL is available."
               : "Checking availability...";

   return (
      <div className="space-y-1">
         <div className="relative">
            <Input
               value={url}
               disabled={disabled}
               placeholder={placeholder}
               onChange={(e) => setUrl(e.target.value.toLowerCase())}
               onBlur={(e) => setUrl(normalizeSlug(e.target.value))}
               className={cn(
                  "h-11 pr-10",
                  (invalidFormat || isDuplicate) &&
                  "focus-visible:ring-red-500/20",
                  isAvailable &&
                  " focus-visible:ring-blue-500/20",
               )}
               autoCapitalize="none"
               autoCorrect="off"
               spellCheck={false}
            />

            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
               {isFetching ? (
                  <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
               ) : invalidFormat || isDuplicate ? (
                  <X className="h-4 w-4 text-red-500" />
               ) : isAvailable ? (
                  <Check className="h-4 w-4 text-blue-500" />
               ) : null}
            </div>
         </div>

         <p
            className={cn(
               "text-xs text-right",
               invalidFormat || isDuplicate
                  ? "text-red-500"
                  : isAvailable
                     ? "text-blue-600"
                     : "text-slate-500",
            )}
         >
            {helperText}
         </p>
      </div>
   );
}