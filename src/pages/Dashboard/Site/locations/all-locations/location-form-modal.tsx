import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { useEffect, useMemo } from "react";
import { useForm, type FieldErrors, type Path, type Resolver, type SubmitHandler } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { LocationItem, LocationPayload } from "@/common/location.interface";
import {
   useCreateLocationMutation,
   useUpdateLocationMutation,
} from "@/redux/store/endpoints/locationEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";

const locationSchema = z.object({
   postcode: z.string().min(1, "Required"),
   locality: z.string().min(1, "Required"),
   state: z.string().min(1, "Required"),

   SA1_NAME_2021: z.string().optional(),
   SA2_NAME_2021: z.string().optional(),
   SA3_NAME_2021: z.string().optional(),
   SA4_NAME_2021: z.string().optional(),

   long: z.coerce.number().optional(),
   lat: z.coerce.number().optional(),
   Lat_precise: z.coerce.number().optional(),
   Long_precise: z.coerce.number().optional(),

   lgaregion: z.string().optional(),
   lgacode: z.string().optional(),
   RA_2021_NAME: z.string().optional(),
});

type Props = {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   location?: LocationItem | null;
   onSuccess?: () => void;
};

type FieldDef<T> = {
   name: Path<T>;
   label: string;
   required?: boolean;
   colSpan?: 1 | 2;
   inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
   placeholder?: string;
   autoComplete?: string;
};

function Field({
   name,
   label,
   required,
   register,
   errors,
   colSpan = 1,
   inputMode,
   placeholder,
   autoComplete,
}: {
   name: Path<LocationPayload>;
   label: string;
   required?: boolean;
   register: ReturnType<typeof useForm<LocationPayload>>["register"];
   errors: FieldErrors<LocationPayload>;
   colSpan?: 1 | 2;
   inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
   placeholder?: string;
   autoComplete?: string;
}) {
   const err = errors[name]?.message as string | undefined;

   return (
      <div className={`${colSpan === 2 ? "col-span-2" : ""} space-y-2`}>
         <Label htmlFor={name}>
            {label}
            {required ? " *" : ""}
         </Label>
         <Input
            id={name}
            inputMode={inputMode}
            placeholder={placeholder}
            autoComplete={autoComplete}
            {...register(name)}
         />
         {err ? <p className="text-sm text-destructive">{err}</p> : null}
      </div>
   );
}

function cleanPayload(data: LocationPayload): LocationPayload {
   const s = (v?: string) => (v?.trim() ? v.trim() : undefined);
   const n = (v?: number) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

   return {
      postcode: data.postcode.trim(),
      locality: data.locality.trim(),
      state: data.state.trim(),

      SA1_NAME_2021: s(data.SA1_NAME_2021),
      SA2_NAME_2021: s(data.SA2_NAME_2021),
      SA3_NAME_2021: s(data.SA3_NAME_2021),
      SA4_NAME_2021: s(data.SA4_NAME_2021),

      long: n(data.long),
      lat: n(data.lat),
      Lat_precise: n(data.Lat_precise),
      Long_precise: n(data.Long_precise),

      lgaregion: s(data.lgaregion),
      lgacode: s(data.lgacode),
      RA_2021_NAME: s(data.RA_2021_NAME),
   };
}

export default function LocationFormModal({
   open,
   onOpenChange,
   location,
   onSuccess,
}: Props) {
   const isEdit = Boolean(location?.id);

   const [createLocation, { isLoading: creating }] = useCreateLocationMutation();
   const [updateLocation, { isLoading: updating }] = useUpdateLocationMutation();

   const defaultValues = useMemo<LocationPayload>(
      () => ({
         postcode: location?.postcode ?? "",
         locality: location?.locality ?? "",
         state: location?.state ?? "",

         SA1_NAME_2021: location?.SA1_NAME_2021 ?? "",
         SA2_NAME_2021: location?.SA2_NAME_2021 ?? "",
         SA3_NAME_2021: location?.SA3_NAME_2021 ?? "",
         SA4_NAME_2021: location?.SA4_NAME_2021 ?? "",

         long: location?.long,
         lat: location?.lat,
         Lat_precise: location?.Lat_precise,
         Long_precise: location?.Long_precise,

         lgaregion: location?.lgaregion ?? "",
         lgacode: location?.lgacode ?? "",
         RA_2021_NAME: location?.RA_2021_NAME ?? "",
      }),
      [location]
   );
   const resolver = zodResolver(locationSchema) as unknown as Resolver<LocationPayload>;
   const form = useForm<LocationPayload>({
      resolver,
      defaultValues: {
         postcode: "",
         locality: "",
         state: "",
      },
   });


   useEffect(() => {
      if (open) form.reset(defaultValues);
   }, [open, form, defaultValues]);

   const busy = creating || updating || form.formState.isSubmitting;

   const fields = useMemo<FieldDef<LocationPayload>[]>(
      () => [
         { name: "postcode", label: "Postcode", required: true, autoComplete: "postal-code" },
         { name: "state", label: "State", required: true, autoComplete: "address-level1" },
         { name: "locality", label: "Locality", required: true, colSpan: 2, autoComplete: "address-level2" },

         { name: "SA1_NAME_2021", label: "SA1" },
         { name: "SA2_NAME_2021", label: "SA2" },
         { name: "SA3_NAME_2021", label: "SA3" },
         { name: "SA4_NAME_2021", label: "SA4" },

         { name: "lat", label: "Latitude", inputMode: "decimal", placeholder: "-41.902129" },
         { name: "long", label: "Longitude", inputMode: "decimal", placeholder: "145.500566" },
         { name: "Lat_precise", label: "Latitude (Precise)", inputMode: "decimal", placeholder: "-41.8041385" },
         { name: "Long_precise", label: "Longitude (Precise)", inputMode: "decimal", placeholder: "145.5425955" },

         { name: "lgaregion", label: "LGA Region", colSpan: 2 },
         { name: "lgacode", label: "LGA Code" },
         { name: "RA_2021_NAME", label: "RA 2021 Name" },
      ],
      []
   );

   const onSubmit: SubmitHandler<LocationPayload> = async (values) => {
      try {
         const payload = cleanPayload(values);

         if (isEdit && location?.id) {
            await updateLocation({ id: location.id, data: payload }).unwrap();
            showSubmittedData("Location updated successfully", "success");
         } else {
            await createLocation(payload).unwrap();
            showSubmittedData("Location created successfully", "success");
         }

         onOpenChange(false);
         onSuccess?.();
      } catch {
         showSubmittedData("Operation failed", "error");
      }
   };

   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
               <DialogTitle>{isEdit ? "Edit Location" : "Add New Location"}</DialogTitle>
               <DialogDescription>
                  {isEdit ? "Update the location details below." : "Fill in the details for the new location."}
               </DialogDescription>
            </DialogHeader>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
               <div className="grid grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto p-2">
                  {fields.map((f) => (
                     <Field
                        key={String(f.name)}
                        name={f.name}
                        label={f.label}
                        required={f.required}
                        colSpan={f.colSpan}
                        inputMode={f.inputMode}
                        placeholder={f.placeholder}
                        autoComplete={f.autoComplete}
                        register={form.register}
                        errors={form.formState.errors}
                     />
                  ))}
               </div>

               <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
                     Cancel
                  </Button>
                  <Button type="submit" disabled={busy}>
                     {busy ? "Saving..." : isEdit ? "Update" : "Create"}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}