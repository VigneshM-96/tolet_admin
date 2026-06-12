import { DemoDataTable } from "@/components/dashboard/DemoDataTable";

const DEMO_ADMINS = [
  { name: "Shajjad", email: "shajjadhossan111@gmail.com", role: "superadmin", status: "Active" },
  { name: "Admin User", email: "admin@tolet.city", role: "admin", status: "Active" },
  { name: "Manager User", email: "manager@tolet.city", role: "manager", status: "Active" },
];

export default function AdminsPage() {
  return (
    <DemoDataTable
      title="Admins"
      columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "role", label: "Role" },
        { key: "status", label: "Status" },
      ]}
      rows={DEMO_ADMINS}
    />
  );
}
