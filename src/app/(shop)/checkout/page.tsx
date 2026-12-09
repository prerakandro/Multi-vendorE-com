import { Button, Card, Field } from "@/components/ui";
import { formatMoney } from "@/lib/money";

/** Checkout screen (UI only in M1 — order/sub-order creation lands in Milestone 4). */
export default function CheckoutPage() {
  const subtotal = 469700, shipping = 4900, total = subtotal + shipping;
  return (
    <div className="grid gap-6 py-4 lg:grid-cols-[1fr_340px]">
      <section className="space-y-5">
        <h1 className="text-lg font-semibold">Checkout</h1>
        <Card className="space-y-4 p-5">
          <p className="font-semibold">Shipping address</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name"><input className="input" /></Field>
            <Field label="Phone"><input className="input" /></Field>
          </div>
          <Field label="Address"><input className="input" /></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="City"><input className="input" /></Field>
            <Field label="State"><input className="input" /></Field>
            <Field label="Postal code"><input className="input" /></Field>
          </div>
        </Card>
        <Card className="space-y-3 p-5">
          <p className="font-semibold">Payment</p>
          <label className="flex items-center gap-2 text-sm"><input type="radio" name="pay" defaultChecked /> Pay online</label>
          <label className="flex items-center gap-2 text-sm"><input type="radio" name="pay" /> Cash on delivery</label>
        </Card>
      </section>

      <aside className="h-fit lg:sticky lg:top-6">
        <Card className="p-5">
          <p className="mb-3 font-semibold">Order summary</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Shipping</dt><dd>{formatMoney(shipping)}</dd></div>
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatMoney(total)}</dd></div>
          </dl>
          <Button href="/checkout/success" className="mt-4 w-full">Place order</Button>
        </Card>
      </aside>
    </div>
  );
}
