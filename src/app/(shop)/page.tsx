import Link from "next/link";
import { Button, Card, Rating } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { categories, products } from "@/lib/mock";

export default function HomePage() {
  const featured = products.slice(0, 8);
  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-accent-muted to-white p-8 sm:p-12">
        <p className="badge bg-accent-muted text-accent">Multi-vendor marketplace</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          One cart. Many stores. Everything in one place.
        </h1>
        <p className="mt-3 max-w-xl text-slate-600">
          Shop thousands of products from independent sellers, checkout once, and track every order.
        </p>
        <div className="mt-6 flex gap-3">
          <Button href="/products">Start shopping</Button>
          <Button href="/sell" variant="outline">Become a seller</Button>
        </div>
      </section>

      {/* Categories */}
      <section>
        <h2 className="mb-3 text-lg font-semibold">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c} href={`/products?category=${encodeURIComponent(c)}`} className="card flex items-center justify-center p-6 text-sm font-medium text-slate-700 hover:border-accent hover:text-accent">
              {c}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Featured products</h2>
          <Link href="/products" className="text-sm font-medium text-accent">View all →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`}>
              <Card className="overflow-hidden transition hover:shadow-md">
                <div className="flex aspect-square items-center justify-center bg-slate-100 text-slate-300">Image</div>
                <div className="space-y-1 p-4">
                  <p className="line-clamp-1 text-sm font-medium">{p.title}</p>
                  <p className="text-xs text-slate-500">{p.store}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-semibold">{formatMoney(p.priceMinor)}</span>
                    <Rating value={p.rating} />
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
