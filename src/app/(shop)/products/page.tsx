import Link from "next/link";
import { Card, Rating, Badge, EmptyState } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { categories, products } from "@/lib/mock";

/** Product listing with search + filters. Filters are static in M1 (UI only). */
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const list = products.filter((p) =>
    (!category || p.category === category) &&
    (!q || p.title.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {/* Filters */}
      <aside className="space-y-5">
        <div className="card p-4">
          <p className="mb-2 text-sm font-semibold">Category</p>
          <ul className="space-y-1 text-sm">
            <li><Link href="/products" className={!category ? "font-semibold text-accent" : "text-slate-600"}>All</Link></li>
            {categories.map((c) => (
              <li key={c}><Link href={`/products?category=${encodeURIComponent(c)}`} className={category === c ? "font-semibold text-accent" : "text-slate-600 hover:text-slate-900"}>{c}</Link></li>
            ))}
          </ul>
        </div>
        <div className="card p-4">
          <p className="mb-2 text-sm font-semibold">Price</p>
          <div className="flex items-center gap-2">
            <input placeholder="Min" className="input" /><span className="text-slate-400">–</span><input placeholder="Max" className="input" />
          </div>
        </div>
        <div className="card p-4">
          <p className="mb-2 text-sm font-semibold">Rating</p>
          {[4, 3, 2].map((r) => <label key={r} className="flex items-center gap-2 py-0.5 text-sm text-slate-600"><input type="checkbox" /> {r}★ & up</label>)}
        </div>
      </aside>

      {/* Results */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">{category ?? "All products"}</h1>
            <p className="text-sm text-slate-500">{list.length} result{list.length === 1 ? "" : "s"}{q ? ` for “${q}”` : ""}</p>
          </div>
          <select className="input w-auto" defaultValue="relevance">
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>

        {list.length === 0 ? (
          <EmptyState title="No products found" body="Try a different category or search term." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {list.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`}>
                <Card className="overflow-hidden transition hover:shadow-md">
                  <div className="relative flex aspect-square items-center justify-center bg-slate-100 text-slate-300">
                    Image
                    {p.stock === 0 && <span className="absolute left-2 top-2"><Badge tone="red">Out of stock</Badge></span>}
                  </div>
                  <div className="space-y-1 p-4">
                    <p className="line-clamp-1 text-sm font-medium">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.store}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-semibold">{formatMoney(p.priceMinor)}</span>
                      <Rating value={p.rating} count={p.ratingCount} />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
