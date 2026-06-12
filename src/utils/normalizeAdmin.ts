import type { Admin } from "@/common/admin.interface";

export function normalizeAdmin(raw: Record<string, unknown>): Admin {
  return {
    id: String(raw._id ?? raw.id ?? ""),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    role: (raw.role as Admin["role"]) ?? "admin",
    is_active: raw.is_active !== false,
    last_login: (raw.last_login as string | null) ?? null,
    created_at: String(raw.createdAt ?? raw.created_at ?? ""),
    updated_at: String(raw.updatedAt ?? raw.updated_at ?? ""),
    created_by: String(raw.created_by ?? ""),
  };
}
