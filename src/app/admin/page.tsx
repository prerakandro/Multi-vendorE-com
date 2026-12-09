import { Button, Card } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { adminStats, pendingSellers } from "@/lib/mock";

export default function AdminDashboard() {
  const stats = [
    { label: "GMV (30d)", value: formatMoney(adminStats.gmvMinor) },
    { label: "Orders", value: adminStats.orders.toLocaleString() },
    { label: "Sellers", value: adminStats.sellers },
    { label: "Pending payouts", value: formatMoney(adminStats.payoutsMinor) },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <p className="font-semibold">Seller applications <span className="text-slate-400">({pendingSellers.length})</span></p>
          <Button href="/admin/sellers" variant="ghost">View all</Button>
        </div>
        <div className="divide-y divide-slate-100">
          {pendingSellers.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-medium">{s.store}</p>
                <p className="text-xs text-slate-500">Applied {s.applied}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline">Reject</Button>
                <Button>Approve</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
