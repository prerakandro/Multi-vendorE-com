import { notFound } from "next/navigation";
import Link from "next/link";
import { Button, Card, Rating, Badge } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { products } from "@/lib/mock";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <div className="space-y-8">
      <nav className="text-sm text-slate-500"><Link href="/products">Products</Link> / <span className="text-slate-700">{p.title}</span></nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="flex aspect-square items-center justify-center rounded-2xl bg-slate-100 text-slate-300">Main image</div>
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => <div key={i} className="flex aspect-square items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-300">{i + 1}</div>)}
          </div>
        </div>

        {/* Info */}
        <div>
          <p className="text-sm text-slate-500">Sold by <Link href="#" className="font-medium text-accent">{p.store}</Link></p>
          <h1 className="mt-1 text-2xl font-bold">{p.title}</h1>
          <div className="mt-2 flex items-center gap-3"><Rating value={p.rating} count={p.ratingCount} />{p.stock > 0 ? <Badge tone="green">In stock</Badge> : <Badge tone="red">Out of stock</Badge>}</div>
          <p className="mt-4 text-3xl font-bold">{formatMoney(p.priceMinor)}</p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-300">
              <button className="px-3 py-2 text-slate-600">−</button>
              <span className="w-10 text-center text-sm">1</span>
              <button className="px-3 py-2 text-slate-600">+</button>
            </div>
            <Button variant="primary" disabled={p.stock === 0}>Add to cart</Button>
            <Button variant="outline">Buy now</Button>
          </div>

          <div className="mt-6 space-y-2 text-sm text-slate-600">
            <p className="font-semibold text-slate-800">Description</p>
            <p>High-quality {p.title.toLowerCase()} from {p.store}. This is placeholder copy for the Milestone 1 prototype; real product descriptions arrive in Milestone 3 (Catalog).</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Reviews ({p.ratingCount})</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between"><p className="text-sm font-medium">Verified buyer</p><Rating value={p.rating} /></div>
              <p className="mt-2 text-sm text-slate-600">Great product, exactly as described. Fast delivery from {p.store}.</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
