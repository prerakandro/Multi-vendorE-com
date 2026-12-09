import { Badge, Card, EmptyState } from "@/components/ui";
import { formatMoney } from "@/lib/money";

const orders = [
  { id: "ORD-20481", date: "9 Dec 2026", sellers: 2, totalMinor: 699800, status: "fulfilled" },
  { id: "ORD-20455", date: "2 Dec 2026", sellers: 1, totalMinor: 349900, status: "partially_fulfilled" },
  { id: "ORD-20390", date: "24 Nov 2026", sellers: 3, totalMinor: 189700, status: "paid" },
];
const tone = { fulfilled: "green", partially_fulfilled: "amber", paid: "accent" } as const;

/** Buyer order history (UI only in M1). */
export default function OrderHistoryPage() {
  if (orders.length === 0) return <div className="py-6"><EmptyState title="No orders yet" body="When you place an order it will show up here." /></div>;
  return (
    <div className="py-4">
      <h1 className="mb-4 text-lg font-semibold">Your orders</h1>
      <div className="space-y-3">
        {orders.map((o) => (
          <Card key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-medium">{o.id}</p>
              <p className="text-xs text-slate-500">{o.date} · {o.sellers} seller{o.sellers > 1 ? "s" : ""}</p>
            </div>
            <p className="text-sm font-semibold">{formatMoney(o.totalMinor)}</p>
            <Badge tone={tone[o.status as keyof typeof tone]}>{o.status.replace("_", " ")}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
