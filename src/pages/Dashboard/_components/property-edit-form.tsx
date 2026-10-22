import type { PropertyEditableFields } from "@/redux/api/api";
import { PROPERTY_EDIT_SECTIONS } from "@/utils/property-edit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  values: PropertyEditableFields;
  onChange: (next: PropertyEditableFields) => void;
  disabled?: boolean;
}

export default function PropertyEditForm({ values, onChange, disabled }: Props) {
  const set = (key: keyof PropertyEditableFields, value: unknown) =>
    onChange({ ...values, [key]: value });

  const read = (key: keyof PropertyEditableFields) =>
    (values as Record<string, unknown>)[key];

  return (
    <div className="space-y-5">
      {PROPERTY_EDIT_SECTIONS.map((section) => (
        <section key={section.title}>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {section.title}
          </h4>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {section.fields.map((field) => {
              const id = `edit-${field.key}`;
              const value = read(field.key);

              if (field.kind === "boolean") {
                return (
                  <label
                    key={field.key}
                    htmlFor={id}
                    className="flex items-center gap-2.5 rounded-md border border-gray-200 px-3 py-2.5 text-sm text-gray-700"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={Boolean(value)}
                      disabled={disabled}
                      onChange={(e) => set(field.key, e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    {field.label}
                  </label>
                );
              }

              return (
                <div
                  key={field.key}
                  className={field.kind === "textarea" ? "sm:col-span-2 lg:col-span-3" : ""}
                >
                  <label htmlFor={id} className="mb-1 block text-xs font-medium text-gray-600">
                    {field.label}
                  </label>

                  {field.kind === "textarea" ? (
                    <Textarea
                      id={id}
                      rows={3}
                      value={String(value ?? "")}
                      disabled={disabled}
                      placeholder={field.placeholder}
                      onChange={(e) => set(field.key, e.target.value)}
                    />
                  ) : (
                    <Input
                      id={id}
                      type={field.kind === "number" ? "number" : "text"}
                      min={field.kind === "number" ? 0 : undefined}
                      value={String(value ?? "")}
                      disabled={disabled}
                      placeholder={field.placeholder}
                      onChange={(e) => set(field.key, e.target.value)}
                    />
                  )}

                  {field.hint && (
                    <p className="mt-1 text-[11px] text-gray-400">{field.hint}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
