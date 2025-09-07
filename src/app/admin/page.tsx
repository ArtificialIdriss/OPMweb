'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const [userEmail, setUserEmail] = useState('');
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserEmail(user.email || '');
      } else {
        router.push('/login');
      }
    });
    return () => unsub();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">Admin Dashboard</h1>
          <p className="text-gray-300">
            Logged in as: <span className="font-mono">{userEmail}</span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
        >
          Logout
        </button>
      </div>

      {/* Quick Actions */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Products */}
          <AdminCard
            title="Products"
            description="View and manage all products."
            href="/admin/products"
            cta="Open"
          />
          <AdminCard
            title="Add Product"
            description="Create a new product, upload images, set price, sizes, stock."
            href="/admin/products/new"
            cta="Create"
          />
          {/* Drops (config) */}
          <AdminCard
            title="Drop Controls"
            description="Toggle drop live status, schedule, and home routing."
            href="/admin/drops"
            cta="Manage"
          />
          {/* Orders (stub for later) */}
          <AdminCard
            title="Orders"
            description="View customer orders and status. (Coming soon)"
            href="/admin/orders"
            cta="View"
          />
          {/* Settings (stub for later) */}
          <AdminCard
            title="Settings"
            description="Admin settings, roles, and site config. (Coming soon)"
            href="/admin/settings"
            cta="Open"
          />
        </div>
      </section>

      {/* Info */}
      <section className="text-gray-300">
        <p>
          Welcome, admin. Use the quick actions above to manage products and drops. You can return here anytime from the sidebar or admin icon.
        </p>
      </section>
    </main>
  );
}

/** Small card component for consistent admin buttons */
function AdminCard({
  title,
  description,
  href,
  cta,
}: {
  title: string;
  description: string;
  href: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <p className="text-sm text-gray-300 mt-1">{description}</p>
        </div>
        <span className="shrink-0 inline-flex items-center justify-center rounded-lg bg-white text-black px-3 py-1.5 font-semibold text-sm group-hover:bg-gray-200 transition">
          {cta}
        </span>
      </div>
    </Link>
  );
}
