import type { PropertyDetail, PropertyEditableFields } from "@/redux/api/api";

type FieldKind = "text" | "number" | "boolean" | "textarea";

interface FieldSpec {
  key: keyof PropertyEditableFields;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  /** Hint under the input, for fields with a server-side constraint. */
  hint?: string;
}

interface Section {
  title: string;
  fields: FieldSpec[];
}

/**
 * Driven by a spec rather than hand-written inputs: there are forty editable
 * fields, and writing each one out would make adding or reordering one a
 * search-and-replace exercise. The keys here must exist in the server's
 * allowlist (admin.property.validation.js) or the save is rejected.
 */
const SECTIONS: Section[] = [
  {
    title: "Basics",
    fields: [
      { key: "propertyType", label: "Property Type", kind: "text", placeholder: "residential / commercial / paid_guest" },
      { key: "apartmentType", label: "Apartment Type", kind: "text" },
      { key: "unitConfig", label: "Unit Config", kind: "text" },
      { key: "rentType", label: "Rent Type", kind: "text" },
    ],
  },
  {
    title: "Location",
    fields: [
      { key: "locality", label: "Locality", kind: "text" },
      { key: "city", label: "City", kind: "text" },
      { key: "state", label: "State", kind: "text" },
      { key: "propertyFacing", label: "Facing", kind: "text" },
    ],
  },
  {
    title: "Size & Layout",
    fields: [
      { key: "bedRoomCount", label: "Bedrooms", kind: "number" },
      { key: "bathroomCount", label: "Bathrooms", kind: "number" },
      { key: "balconyCount", label: "Balconies", kind: "number" },
      { key: "roomCount", label: "Rooms", kind: "number" },
      { key: "cabinCount", label: "Cabins", kind: "number" },
      { key: "meetingHallCount", label: "Meeting Halls", kind: "number" },
      { key: "floorNumber", label: "Floor Number", kind: "number" },
      { key: "totalNumberOfFloor", label: "Total Floors", kind: "number" },
      { key: "sqFt", label: "Area (sq ft)", kind: "text" },
    ],
  },
  {
    title: "Pricing",
    fields: [
      { key: "monthlyRent", label: "Monthly Rent (₹)", kind: "number" },
      { key: "maintenance", label: "Maintenance (₹)", kind: "number" },
      { key: "securityDeposit", label: "Security Deposit", kind: "text" },
      { key: "electricityBill", label: "Electricity Bill", kind: "text" },
      { key: "paidRentalVia", label: "Rent Paid Via", kind: "text" },
      { key: "leaseMonths", label: "Lease (months)", kind: "number", hint: "11 or more" },
      { key: "noticePeriod", label: "Notice Period", kind: "text" },
      { key: "isNegotiable", label: "Rent is negotiable", kind: "boolean" },
    ],
  },
  {
    title: "Tenancy & Condition",
    fields: [
      { key: "furnishedType", label: "Furnishing", kind: "text" },
      { key: "preferredTenant", label: "Preferred Tenant", kind: "text" },
      { key: "gender", label: "Gender Preference", kind: "text" },
      { key: "occupancy", label: "Occupancy", kind: "text" },
      { key: "petsAllowed", label: "Pets Allowed", kind: "text" },
      { key: "ownerAtPlace", label: "Owner At Place", kind: "text" },
      { key: "propertyAge", label: "Property Age", kind: "text" },
      { key: "availableFrom", label: "Available From", kind: "text" },
      { key: "waterResource", label: "Water Resource", kind: "text" },
      { key: "eAgreementType", label: "E-Agreement Type", kind: "text" },
      { key: "isBrokerExcuse", label: "No brokers", kind: "boolean" },
    ],
  },
  {
    title: "Description",
    fields: [
      { key: "additionalDetails", label: "Additional Details", kind: "textarea" },
    ],
  },
];

export const PROPERTY_EDIT_SECTIONS = SECTIONS;

/** Current values pulled off a loaded property, ready to seed the form. */
export function toEditableValues(detail: PropertyDetail): PropertyEditableFields {
  const out: Record<string, unknown> = {};
  for (const section of SECTIONS) {
    for (const field of section.fields) {
      const value = (detail as unknown as Record<string, unknown>)[field.key];
      if (field.kind === "boolean") out[field.key] = Boolean(value);
      else out[field.key] = value ?? "";
    }
  }
  return out as PropertyEditableFields;
}

/**
 * Only the fields the admin actually changed.
 *
 * Sending the whole form back would rewrite every field on every save, turning
 * an untouched empty field into an explicit "clear this" and stamping values
 * the admin never looked at. Numbers are compared after coercion because the
 * inputs hand back strings.
 */
export function diffEditableValues(
  original: PropertyEditableFields,
  current: PropertyEditableFields,
): PropertyEditableFields {
  const changed: Record<string, unknown> = {};

  for (const section of SECTIONS) {
    for (const field of section.fields) {
      const before = (original as Record<string, unknown>)[field.key];
      const after = (current as Record<string, unknown>)[field.key];

      if (field.kind === "number") {
        const b = before === "" || before == null ? null : Number(before);
        const a = after === "" || after == null ? null : Number(after);
        if (a !== b) changed[field.key] = a;
        continue;
      }

      if (field.kind === "boolean") {
        if (Boolean(before) !== Boolean(after)) changed[field.key] = Boolean(after);
        continue;
      }

      const b = String(before ?? "").trim();
      const a = String(after ?? "").trim();
      if (a !== b) changed[field.key] = a;
    }
  }

  return changed as PropertyEditableFields;
}
