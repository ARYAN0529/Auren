import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
 // ye rotects all admin pages and provides navigation.                        
// Async gate: non-admins are redirected before seeing anything
async function AdminGate({ children }: { children: React.ReactNode }) {
  // Marks this as per-request, so it is never prerendered at build time
  await connection();
  await requireAdmin();

  return (
    <>
      <nav className="mb-8 flex gap-6 border-b pb-3 text-sm font-medium">
        <Link href="/admin" className="hover:text-wine">Dashboard</Link>
        <Link href="/admin/orders" className="hover:text-wine">Orders</Link>
        <Link href="/admin/products" className="hover:text-wine">Products</Link>
      </nav>
      {children}
    </>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Wine strip behind the transparent navbar */}
      <div className="h-20 bg-wine" />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<p>Loading...</p>}>
          <AdminGate>{children}</AdminGate>
        </Suspense>
      </div>
    </>
  );
}