import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { Admin } from "@/common/admin.interface";
import {
  useGetAdminsQuery,
  useCreateAdminMutation,
  useUpdateAdminMutation,
  useDeleteAdminMutation,
  type AdminRole,
  type CreateAdminPayload,
} from "@/redux/api/api";
import { selectRole, selectUser } from "@/redux/api/authSlice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, RefreshCw, Trash2, Pencil, Plus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

const ADMIN_ROLES: AdminRole[] = ["superadmin", "admin", "manager"];

const EMPTY_CREATE_FORM: CreateAdminPayload = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "admin",
};

interface EditModalState {
  isOpen: boolean;
  admin: Admin | null;
  name: string;
  email: string;
  phone: string;
  role: AdminRole;
  password: string;
}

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
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getRoleColor(role: AdminRole) {
  const colors: Record<AdminRole, string> = {
    superadmin: "bg-purple-100 text-purple-800",
    admin: "bg-blue-100 text-blue-800",
    manager: "bg-orange-100 text-orange-800",
  };
  return colors[role];
}

export default function AdminsPage() {
  const currentRole = useSelector(selectRole);
  const currentUser = useSelector(selectUser);
  const isSuperadmin = currentRole === "superadmin";

  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateAdminPayload>(EMPTY_CREATE_FORM);
  const [editModal, setEditModal] = useState<EditModalState>({
    isOpen: false,
    admin: null,
    name: "",
    email: "",
    phone: "",
    role: "admin",
    password: "",
  });

  const { data: admins = [], isLoading, isFetching, error, refetch } = useGetAdminsQuery(undefined, {
    skip: !isSuperadmin,
  });

  const [createAdmin, createState] = useCreateAdminMutation();
  const [updateAdmin, updateState] = useUpdateAdminMutation();
  const [deleteAdmin, deleteState] = useDeleteAdminMutation();

  const filteredAdmins = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return admins;

    return admins.filter((admin) => {
      const haystack = [admin.name, admin.email, admin.phone, admin.role].join(" ").toLowerCase();
      return haystack.includes(query);
    });
  }, [admins, search]);

  const busy = createState.isLoading || updateState.isLoading || deleteState.isLoading;

  const resetCreateForm = () => {
    setCreateForm(EMPTY_CREATE_FORM);
  };

  const handleCreate = async () => {
    if (!createForm.name.trim() || !createForm.email.trim() || !createForm.phone.trim()) {
      toast.error("Name, email, and phone are required.");
      return;
    }
    if (createForm.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    try {
      await createAdmin(createForm).unwrap();
      toast.success("Admin created successfully");
      setCreateOpen(false);
      resetCreateForm();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleEditClick = (admin: Admin) => {
    setEditModal({
      isOpen: true,
      admin,
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      role: admin.role as AdminRole,
      password: "",
    });
  };

  const handleUpdate = async () => {
    if (!editModal.admin) return;

    if (!editModal.name.trim() || !editModal.email.trim() || !editModal.phone.trim()) {
      toast.error("Name, email, and phone are required.");
      return;
    }
    if (editModal.password && editModal.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    try {
      await updateAdmin({
        id: editModal.admin.id,
        body: {
          name: editModal.name.trim(),
          email: editModal.email.trim(),
          phone: editModal.phone.trim(),
          role: editModal.role,
          ...(editModal.password ? { password: editModal.password } : {}),
        },
      }).unwrap();

      toast.success("Admin updated successfully");
      setEditModal({
        isOpen: false,
        admin: null,
        name: "",
        email: "",
        phone: "",
        role: "admin",
        password: "",
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (admin: Admin) => {
    if (admin.id === currentUser?.admin?.id) {
      toast.error("You cannot delete your own account.");
      return;
    }

    const confirmed = confirm(`Delete admin ${admin.name || admin.email}?`);
    if (!confirmed) return;

    try {
      await deleteAdmin(admin.id).unwrap();
      toast.success("Admin deleted successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  if (!isSuperadmin) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Admins</h1>
          <p className="text-sm text-muted-foreground">Manage admin panel accounts.</p>
        </div>
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">Superadmin access required</p>
            <p className="mt-1 text-amber-800">
              Only superadmins can view, create, edit, or delete admin accounts.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#191c1e]">Admins</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage admin panel accounts and roles.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Admin
          </Button>
        </div>
      </div>

      <input
        type="search"
        id="admin-list-search"
        name="admin-list-search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        readOnly
        onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
        placeholder="Search name, email, phone, role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm lg:max-w-md"
      />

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
                  <th className="px-4 py-3 text-left font-medium">Admin</th>
                  <th className="px-4 py-3 text-left font-medium">Contact</th>
                  <th className="px-4 py-3 text-left font-medium">Role</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAdmins.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No admins found
                    </td>
                  </tr>
                ) : (
                  filteredAdmins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900">{admin.name || "—"}</div>
                        <div className="text-xs text-gray-500">{admin.id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-gray-900">{admin.email || "—"}</div>
                        <div className="text-xs text-gray-500">{admin.phone || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getRoleColor(admin.role as AdminRole)}`}
                        >
                          {admin.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            admin.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {admin.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {formatDate(admin.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="Edit admin"
                            disabled={busy}
                            onClick={() => handleEditClick(admin)}
                            className="rounded p-1.5 text-[#0b8be0] hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete admin"
                            disabled={busy || admin.id === currentUser?.admin?.id}
                            onClick={() => handleDelete(admin)}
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

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) resetCreateForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Admin</DialogTitle>
          </DialogHeader>

          <form
            autoComplete="off"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void handleCreate();
            }}
          >
            <div>
              <Label htmlFor="create-name">Name</Label>
              <Input
                id="create-name"
                name="create-admin-name"
                autoComplete="off"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                placeholder="Full name"
              />
            </div>

            <div>
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                name="create-admin-email"
                type="email"
                autoComplete="off"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                placeholder="admin@tolet.city"
              />
            </div>

            <div>
              <Label htmlFor="create-phone">Phone</Label>
              <Input
                id="create-phone"
                name="create-admin-phone"
                autoComplete="off"
                value={createForm.phone}
                onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                placeholder="Phone number"
              />
            </div>

            <div>
              <Label htmlFor="create-password">Password</Label>
              <Input
                id="create-password"
                name="create-admin-password"
                type="password"
                autoComplete="new-password"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                placeholder="Minimum 6 characters"
              />
            </div>

            <div>
              <Label>Role</Label>
              <Select
                value={createForm.role}
                onValueChange={(val) =>
                  setCreateForm({ ...createForm, role: val as AdminRole })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ADMIN_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCreateOpen(false);
                  resetCreateForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createState.isLoading}>
                {createState.isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Admin"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editModal.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditModal({
              isOpen: false,
              admin: null,
              name: "",
              email: "",
              phone: "",
              role: "admin",
              password: "",
            });
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Admin</DialogTitle>
          </DialogHeader>

          {editModal.admin && (
            <form
              autoComplete="off"
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void handleUpdate();
              }}
            >
              <div>
                <Label htmlFor="edit-name">Name</Label>
                <Input
                  id="edit-name"
                  name="edit-admin-name"
                  autoComplete="off"
                  value={editModal.name}
                  onChange={(e) => setEditModal({ ...editModal, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  name="edit-admin-email"
                  type="email"
                  autoComplete="off"
                  value={editModal.email}
                  onChange={(e) => setEditModal({ ...editModal, email: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  name="edit-admin-phone"
                  autoComplete="off"
                  value={editModal.phone}
                  onChange={(e) => setEditModal({ ...editModal, phone: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="edit-password">New Password</Label>
                <Input
                  id="edit-password"
                  name="edit-admin-password"
                  type="password"
                  autoComplete="new-password"
                  value={editModal.password}
                  onChange={(e) => setEditModal({ ...editModal, password: e.target.value })}
                  placeholder="Leave blank to keep current password"
                />
              </div>

              <div>
                <Label>Role</Label>
                <Select
                  value={editModal.role}
                  onValueChange={(val) =>
                    setEditModal({ ...editModal, role: val as AdminRole })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ADMIN_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setEditModal({
                      isOpen: false,
                      admin: null,
                      name: "",
                      email: "",
                      phone: "",
                      role: "admin",
                      password: "",
                    })
                  }
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateState.isLoading}>
                  {updateState.isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
