import { DemoDataTable } from "@/components/dashboard/DemoDataTable";

const DEMO_USERS = [
  { name: "Asha Verma", email: "tenant@example.com", phone: "9876543210", role: "tenant", status: "Active" },
  { name: "Ravi Kumar", email: "landlord@example.com", phone: "9123456780", role: "landlord", status: "Active" },
  { name: "Suresh Broker", email: "broker@example.com", phone: "9988776655", role: "broker", status: "Pending" },
];

export default function UsersPage() {
  return (
    <DemoDataTable
      title="Users"
      columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "role", label: "Role" },
        { key: "status", label: "Status" },
      ]}
      rows={DEMO_USERS}
    />
  );
}
