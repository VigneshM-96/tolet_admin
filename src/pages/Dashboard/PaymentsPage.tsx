import { DemoDataTable } from "@/components/dashboard/DemoDataTable";

const DEMO_PAYMENTS = [
  { id: "pay_001", user: "Asha Verma", amount: "₹99", status: "paid", date: "12 Jun 2026" },
  { id: "pay_002", user: "Ravi Kumar", amount: "₹99", status: "paid", date: "11 Jun 2026" },
  { id: "pay_003", user: "Suresh Broker", amount: "₹99", status: "refunded", date: "10 Jun 2026" },
];

export default function PaymentsPage() {
  return (
    <DemoDataTable
      title="Payments"
      columns={[
        { key: "id", label: "Payment ID" },
        { key: "user", label: "User" },
        { key: "amount", label: "Amount" },
        { key: "status", label: "Status" },
        { key: "date", label: "Date" },
      ]}
      rows={DEMO_PAYMENTS}
    />
  );
}
