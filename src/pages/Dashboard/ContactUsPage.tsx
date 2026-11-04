import { useState, type ReactNode } from "react";
import {
  CONTACT_INQUIRY_TYPES,
  useGetContactsQuery,
  useCreateContactMutation,
  useUpdateContactMutation,
  useDeleteContactMutation,
  useBulkDeleteContactsMutation,
  type ContactMessage,
  type ContactPayload,
  type ContactStatus,
} from "@/redux/api/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Eye, Loader2, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";

const PAGE_SIZE = 20;

const CONTACT_STATUSES: ContactStatus[] = ["new", "in_progress", "resolved", "closed"];

const EMPTY_FORM: Required<ContactPayload> = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  inquiryType: "General Inquiry",
  message: "",
  status: "new",
  adminNotes: "",
};

type FormState = Required<ContactPayload>;

function getApiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "status" in error) {
    const err = error as { status: string | number; data?: { message?: string }; error?: string };
    if (err.status === "FETCH_ERROR") {
      return "Cannot reach the server. Make sure the backend is running on port 7088.";
    }
    if (typeof err.data?.message === "string") return err.data.message;
    if (typeof err.error === "string") return err.error;
  }
  return "Something went wrong. Please try again.";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function titleCase(value?: string | null) {
  if (!value) return "—";
  return value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getStatusColor(status: ContactStatus) {
  const colors: Record<ContactStatus, string> = {
    new: "bg-blue-100 text-blue-800",
    in_progress: "bg-yellow-100 text-yellow-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-gray-100 text-gray-800",
  };
  return colors[status] ?? "bg-gray-100 text-gray-800";
}

function toForm(contact: ContactMessage): FormState {
  return {
    name: contact.name ?? "",
    email: contact.email ?? "",
    phone: contact.phone ?? "",
    subject: contact.subject ?? "",
    inquiryType: contact.inquiryType ?? "General Inquiry",
    message: contact.message ?? "",
    status: contact.status ?? "new",
    adminNotes: contact.adminNotes ?? "",
  };
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">{title}</h3>
      <div className="divide-y divide-gray-100">{children}</div>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="shrink-0 text-xs font-medium text-gray-500">{label}</span>
      <span className="break-all text-right text-sm text-gray-900">{value}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

export default function ContactUsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<ContactStatus | "">("");
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [viewContact, setViewContact] = useState<ContactMessage | null>(null);
  // An open form with no editingId is creating a new record.
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const { data, isLoading, isFetching, error, refetch } = useGetContactsQuery({
    status: statusFilter || undefined,
    inquiryType: typeFilter || undefined,
    search: search || undefined,
    page,
    limit: PAGE_SIZE,
  });

  const contacts = data?.data ?? [];
  const pagination = data?.pagination;
  const counts = data?.counts ?? {};

  const [createContact, createState] = useCreateContactMutation();
  const [updateContact, updateState] = useUpdateContactMutation();
  const [deleteContact, deleteState] = useDeleteContactMutation();
  const [bulkDeleteContacts, bulkDeleteState] = useBulkDeleteContactsMutation();

  const saving = createState.isLoading || updateState.isLoading;
  const busy = deleteState.isLoading || bulkDeleteState.isLoading || updateState.isLoading;

  const resetPaging = () => {
    setPage(1);
    setSelected(new Set());
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (contact: ContactMessage) => {
    setEditingId(contact._id);
    setForm(toForm(contact));
    setFormOpen(true);
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Name, email and message are required");
      return;
    }

    try {
      if (editingId) {
        await updateContact({ id: editingId, ...form }).unwrap();
        toast.success("Contact message updated");
      } else {
        await createContact(form).unwrap();
        toast.success("Contact message created");
      }
      setFormOpen(false);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleStatusChange = async (contact: ContactMessage, status: ContactStatus) => {
    try {
      await updateContact({ id: contact._id, status }).unwrap();
      toast.success(`Marked as ${titleCase(status)}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this contact message? This cannot be undone.")) return;

    try {
      await deleteContact(id).unwrap();
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      if (viewContact?._id === id) setViewContact(null);
      toast.success("Contact message deleted");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleBulkDelete = async () => {
    const ids = [...selected];
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} contact message(s)? This cannot be undone.`)) return;

    try {
      const result = await bulkDeleteContacts(ids).unwrap();
      setSelected(new Set());
      toast.success(`Deleted ${result.deletedCount} message(s)`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const allOnPageSelected = contacts.length > 0 && contacts.every((c) => selected.has(c._id));

  const toggleAll = () =>
    setSelected(allOnPageSelected ? new Set() : new Set(contacts.map((c) => c._id)));

  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Contact Us</h1>
          <p className="text-sm text-muted-foreground">
            Messages sent through the website's Contact Us form. Track, update, or remove them.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Message
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CONTACT_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => {
              setStatusFilter(statusFilter === status ? "" : status);
              resetPaging();
            }}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset transition ${
              statusFilter === status ? "ring-[#0b8be0]" : "ring-transparent"
            } ${getStatusColor(status)}`}
          >
            {titleCase(status)}
            <span className="font-semibold">{counts[status] ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search name, email, phone, subject, message..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            resetPaging();
          }}
          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            resetPaging();
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Inquiry Types</option>
          {CONTACT_INQUIRY_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ContactStatus | "");
            resetPaging();
          }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {CONTACT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {titleCase(status)}
            </option>
          ))}
        </select>
      </div>

      {selected.size > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm">
          <span className="text-red-800">{selected.size} selected</span>
          <Button
            variant="destructive"
            size="sm"
            disabled={bulkDeleteState.isLoading}
            onClick={handleBulkDelete}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {bulkDeleteState.isLoading ? "Deleting..." : "Delete selected"}
          </Button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {getApiErrorMessage(error)}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#0b8be0]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="w-10 px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={allOnPageSelected}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Sender</th>
                  <th className="px-4 py-3 text-left font-medium">Subject / Message</th>
                  <th className="px-4 py-3 text-left font-medium">Inquiry Type</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Received</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {contacts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                      No contact messages found
                    </td>
                  </tr>
                ) : (
                  contacts.map((contact) => (
                    <tr
                      key={contact._id}
                      className={`hover:bg-gray-50 ${contact.status === "new" ? "bg-blue-50/40" : ""}`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select message from ${contact.name}`}
                          checked={selected.has(contact._id)}
                          onChange={() => toggleOne(contact._id)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{contact.name}</div>
                        <div className="text-xs text-gray-500">{contact.email}</div>
                        {contact.phone && (
                          <div className="text-xs text-gray-500">{contact.phone}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-[260px] truncate font-medium text-gray-900">
                          {contact.subject || "(no subject)"}
                        </div>
                        <div className="max-w-[260px] truncate text-xs text-gray-500">
                          {contact.message}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{contact.inquiryType}</td>
                      <td className="px-4 py-3">
                        <select
                          value={contact.status}
                          disabled={busy}
                          onChange={(e) =>
                            handleStatusChange(contact, e.target.value as ContactStatus)
                          }
                          className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium ${getStatusColor(contact.status)}`}
                        >
                          {CONTACT_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {titleCase(status)}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {formatDate(contact.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View details"
                            onClick={() => setViewContact(contact)}
                            className="rounded p-1.5 text-gray-600 hover:bg-gray-100"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Edit"
                            disabled={busy}
                            onClick={() => openEdit(contact)}
                            className="rounded p-1.5 text-[#0b8be0] hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            disabled={busy}
                            onClick={() => handleDelete(contact._id)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} messages
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => p - 1);
                setSelected(new Set());
              }}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => {
                setPage((p) => p + 1);
                setSelected(new Set());
              }}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* View details modal */}
      <Dialog
        open={!!viewContact}
        onOpenChange={(open) => {
          if (!open) setViewContact(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Contact Message</DialogTitle>
          </DialogHeader>

          {viewContact && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div>
                  <p className="text-lg font-semibold text-gray-900">
                    {viewContact.subject || "(no subject)"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {viewContact.inquiryType} · {formatDate(viewContact.createdAt)}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(viewContact.status)}`}
                >
                  {titleCase(viewContact.status)}
                </span>
              </div>

              <DetailSection title="Sender">
                <DetailField label="Name" value={viewContact.name} />
                <DetailField
                  label="Email"
                  value={
                    <a href={`mailto:${viewContact.email}`} className="text-[#0b8be0] hover:underline">
                      {viewContact.email}
                    </a>
                  }
                />
                <DetailField label="Phone" value={viewContact.phone || "—"} />
              </DetailSection>

              <DetailSection title="Message">
                <p className="whitespace-pre-wrap py-1.5 text-sm text-gray-900">
                  {viewContact.message}
                </p>
              </DetailSection>

              <DetailSection title="Admin Notes">
                <p className="whitespace-pre-wrap py-1.5 text-sm text-gray-900">
                  {viewContact.adminNotes || "—"}
                </p>
              </DetailSection>

              <DetailSection title="Meta">
                <DetailField label="Source" value={titleCase(viewContact.source)} />
                <DetailField label="IP Address" value={viewContact.ip || "—"} />
                <DetailField label="Last Updated" value={formatDate(viewContact.updatedAt)} />
              </DetailSection>

              <DialogFooter className="gap-2 sm:gap-0">
                <Button
                  variant="outline"
                  onClick={() => {
                    const contact = viewContact;
                    setViewContact(null);
                    openEdit(contact);
                  }}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / edit modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Contact Message" : "Add Contact Message"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *">
                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </Field>
              <Field label="Email *">
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                />
              </Field>
              <Field label="Phone">
                <Input value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
              </Field>
              <Field label="Inquiry Type">
                <select
                  value={form.inquiryType}
                  onChange={(e) =>
                    setField("inquiryType", e.target.value as FormState["inquiryType"])
                  }
                  className="h-9 w-full rounded-md border border-gray-300 px-3 text-sm"
                >
                  {CONTACT_INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Subject">
              <Input value={form.subject} onChange={(e) => setField("subject", e.target.value)} />
            </Field>

            <Field label="Message *">
              <Textarea
                rows={5}
                value={form.message}
                onChange={(e) => setField("message", e.target.value)}
              />
            </Field>

            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => setField("status", e.target.value as ContactStatus)}
                className="h-9 w-full rounded-md border border-gray-300 px-3 text-sm"
              >
                {CONTACT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {titleCase(status)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Admin Notes">
              <Textarea
                rows={3}
                placeholder="Internal notes — never shown to the sender"
                value={form.adminNotes}
                onChange={(e) => setField("adminNotes", e.target.value)}
              />
            </Field>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button disabled={saving} onClick={handleSave}>
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
