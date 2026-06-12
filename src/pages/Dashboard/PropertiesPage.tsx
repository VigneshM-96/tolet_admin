import { DemoDataTable } from "@/components/dashboard/DemoDataTable";

const DEMO_PROPERTIES = [
  { title: "2 BHK in Koramangala", owner: "Ravi Kumar", city: "Bangalore", status: "approved", rent: "₹28,000" },
  { title: "Studio in Indiranagar", owner: "Suresh Broker", city: "Bangalore", status: "pending", rent: "₹18,500" },
  { title: "3 BHK in Anna Nagar", owner: "Ravi Kumar", city: "Chennai", status: "hold", rent: "₹32,000" },
];

export default function PropertiesPage() {
  return (
    <DemoDataTable
      title="Properties"
      columns={[
        { key: "title", label: "Property" },
        { key: "owner", label: "Owner" },
        { key: "city", label: "City" },
        { key: "rent", label: "Rent" },
        { key: "status", label: "Status" },
      ]}
      rows={DEMO_PROPERTIES}
    />
  );
}
