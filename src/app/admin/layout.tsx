import Link from "next/link";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/sellers", label: "Sellers" },
  { href: "/admin/buyers", label: "Buyers" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/commission", label: "Commission" },
  { href: "/admin/payouts", label: "Payouts" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/settings", label: "Settings" },
];

/** Admin console shell. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-r border-slate-200 bg-slate-900 p-4 text-slate-300 lg:min-h-screen">
        <Link href="/" className="block px-2 text-lg font-bold text-white">Marketplace</Link>
        <p className="mb-4 px-2 text-xs text-slate-500">Admin console</p>
        <nav className="space-y-1">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white">{n.label}</Link>
          ))}
        </nav>
      </aside>
      <main className="p-6">{children}</main>
    </div>
  );
}
