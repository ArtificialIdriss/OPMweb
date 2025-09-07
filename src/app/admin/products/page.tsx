'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import Link from 'next/link';

export default function AdminProductsListPage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    })();
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 text-white">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-extrabold">Products</h1>
        <Link href="/admin/products/new" className="px-4 py-2 rounded bg-white text-black font-semibold hover:bg-gray-200">
          + New
        </Link>
      </div>

      <ul className="space-y-3">
        {items.map(p => (
          <li key={p.id} className="p-4 rounded bg-white/5 flex items-center justify-between">
            <div>
              <div className="font-semibold">{p.name}</div>
              <div className="text-sm text-gray-300">${Number(p.price).toFixed(2)} • {p.active ? 'Active' : 'Hidden'}</div>
            </div>
            <Link href={`/product/${p.slug}`} className="underline hover:opacity-80">View</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
