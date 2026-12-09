import { Badge, Button, Card } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { sellerStats, sellerOrders } from "@/lib/mock";

const statusTone = { processing: "amber", shipped: "accent", delivered: "green" } as const;

export default function SellerDashboard() {
  const stats = [
    { label: "Sales (30d)", value: formatMoney(sellerStats.salesMinor) },
    { label: "Orders", value: sellerStats.orders },
    { label: "Products", value: sellerStats.products },
    { label: "Available balance", value: formatMoney(sellerStats.balanceMinor) },
  ];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Dashboard</h1>
        <Button href="/seller/products">+ Add product</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{s.value}</p>
          </Card>
        ))}
      </div>

      {sellerStats.lowStock > 0 && (
        <Card className="flex items-center justify-between border-amber-200 bg-amber-50/50 p-4">
          <p className="text-sm text-amber-800">{sellerStats.lowStock} products are low on stock.</p>
          <Button href="/seller/products" variant="outline">Review</Button>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between border-b border-slate-100 p-4">
          <p className="font-semibold">Recent orders</p>
          <Button href="/seller/orders" variant="ghost">View all</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-400"><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {sellerOrders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-medium">{o.id}</td>
                  <td className="px-4 py-3 text-slate-600">{o.buyer}</td>
                  <td className="px-4 py-3 text-slate-600">{o.items}</td>
                  <td className="px-4 py-3">{formatMoney(o.totalMinor)}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone[o.status as keyof typeof statusTone]}>{o.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
