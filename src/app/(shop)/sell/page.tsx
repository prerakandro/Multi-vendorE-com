import { Button, Card, Field } from "@/components/ui";

/** Become-a-seller application (UI only in M1). Submits to pending; admin approves. */
export default function SellPage() {
  return (
    <div className="mx-auto max-w-2xl py-6">
      <h1 className="text-2xl font-bold">Start selling on Marketplace</h1>
      <p className="mt-2 text-slate-600">Tell us about your store. An admin reviews every application before your store goes live.</p>
      <Card className="mt-6 space-y-4 p-6">
        <Field label="Store name"><input className="input" placeholder="e.g. UrbanThreads" /></Field>
        <Field label="Store description" hint="What do you sell? This shows on your store page."><textarea className="input min-h-24" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contact email"><input type="email" className="input" /></Field>
          <Field label="Phone"><input className="input" /></Field>
        </div>
        <Field label="Payout details" hint="Bank or UPI — used when you request payouts."><input className="input" placeholder="Account / UPI ID" /></Field>
        <div className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" /> I agree to the seller terms and commission policy.</div>
        <Button type="submit" className="w-full">Submit application</Button>
      </Card>
    </div>
  );
}
