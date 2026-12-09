import Link from "next/link";

/** Buyer storefront shell: top navigation + footer. Unbranded "Marketplace". */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link href="/" className="text-lg font-bold tracking-tight">Marketplace</Link>
          <form action="/products" className="hidden flex-1 md:block">
            <input name="q" placeholder="Search products across all stores…" className="input" />
          </form>
          <nav className="ml-auto flex items-center gap-1 text-sm">
            <Link href="/products" className="btn-ghost">Browse</Link>
            <Link href="/sell" className="btn-ghost">Sell</Link>
            <Link href="/account/orders" className="btn-ghost">Orders</Link>
            <Link href="/cart" className="btn-outline">Cart</Link>
            <Link href="/login" className="btn-primary">Sign in</Link>
          </nav>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-2 md:hidden">
          <form action="/products"><input name="q" placeholder="Search…" className="input" /></form>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>

      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-slate-500 sm:grid-cols-4">
          <div>
            <p className="font-bold text-slate-800">Marketplace</p>
            <p className="mt-2">An unbranded multi-vendor marketplace.</p>
          </div>
          <div><p className="font-semibold text-slate-700">Buy</p><ul className="mt-2 space-y-1"><li>Browse</li><li>Categories</li><li>Deals</li></ul></div>
          <div><p className="font-semibold text-slate-700">Sell</p><ul className="mt-2 space-y-1"><li>Start selling</li><li>Seller center</li><li>Fees</li></ul></div>
          <div><p className="font-semibold text-slate-700">Help</p><ul className="mt-2 space-y-1"><li>Support</li><li>Returns</li><li>Privacy</li></ul></div>
        </div>
      </footer>
    </div>
  );
}
