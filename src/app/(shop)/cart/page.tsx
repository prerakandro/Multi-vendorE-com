import { Button, Card } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { products } from "@/lib/mock";

/** Multi-seller cart: items grouped by store, one checkout. UI only in M1. */
export default function CartPage() {
  const lines = [
    { p: products[0], qty: 1 },
    { p: products[5], qty: 1 },
    { p: products[1], qty: 2 },
  ];
  const byStore = lines.reduce<Record<string, typeof lines>>((acc, l) => {
    (acc[l.p.store] ??= []).push(l); return acc;
  }, {});
  const subtotal = lines.reduce((s, l) => s + l.p.priceMinor * l.qty, 0);
  const shipping = 4900;
  const total = subtotal + shipping;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="space-y-5">
        <h1 className="text-lg font-semibold">Your cart ({lines.length} items)</h1>
        {Object.entries(byStore).map(([store, items]) => (
          <Card key={store} className="p-4">
            <p className="mb-3 text-sm font-semibold text-slate-700">Sold by {store}</p>
            <div className="divide-y divide-slate-100">
              {items.map(({ p, qty }) => (
                <div key={p.id} className="flex items-center gap-4 py-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-300">Img</div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{p.title}</p>
                    <p className="text-xs text-slate-500">{formatMoney(p.priceMinor)}</p>
                  </div>
                  <div className="flex items-center rounded-lg border border-slate-300 text-sm">
                    <button className="px-2.5 py-1.5 text-slate-600">−</button>
                    <span className="w-8 text-center">{qty}</span>
                    <button className="px-2.5 py-1.5 text-slate-600">+</button>
                  </div>
                  <p className="w-24 text-right text-sm font-semibold">{formatMoney(p.priceMinor * qty)}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </section>

      {/* Summary */}
      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <Card className="p-5">
          <p className="mb-3 font-semibold">Order summary</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd>{formatMoney(shipping)}</dd></div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
          </dl>
          <div className="mt-4 flex gap-2">
            <input placeholder="Coupon code" className="input" />
            <Button variant="outline">Apply</Button>
          </div>
          <Button href="/checkout" className="mt-4 w-full">Proceed to checkout</Button>
          <p className="mt-2 text-center text-xs text-slate-400">Your order will be split per seller automatically.</p>
        </Card>
      </aside>
    </div>
  );
}
