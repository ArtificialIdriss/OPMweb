// src/app/store/page.tsx
'use client';

import { useEffect, useState } from 'react';
import CloudMain from '@/components/CloudMain';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/components/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, documentId } from 'firebase/firestore';

type Drop = {
  id: string;
  name: string;
  description?: string;
  status: 'live' | 'draft' | 'archived';
  productIds?: string[];
};

type DropWithItems = { drop: Drop; items: Product[] };

export default function StorePage() {
  const [loading, setLoading] = useState(true);
  const [drops, setDrops] = useState<DropWithItems[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError('');
      try {
        const dropsQ = query(collection(db, 'drops'), where('status', '==', 'live'));
        const dropsSnap = await getDocs(dropsQ);

        const chunk = <T,>(arr: T[], size: number) =>
          Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
            arr.slice(i * size, i * size + size)
          );

        const results: DropWithItems[] = [];

        for (const d of dropsSnap.docs) {
          const data = d.data() as any;
          const drop: Drop = {
            id: d.id,
            name: data.name ?? d.id,
            description: data.description ?? '',
            status: data.status,
            productIds: Array.isArray(data.productIds) ? data.productIds : [],
          };

          let items: Product[] = [];

          if (drop.productIds?.length) {
            for (const ids of chunk(drop.productIds, 10)) {
              const qy = query(collection(db, 'products'), where(documentId(), 'in', ids));
              const snap = await getDocs(qy);
              items = items.concat(snap.docs.map(p => ({ id: p.id, ...p.data() } as Product)));
            }
            const order = new Map(drop.productIds.map((id, i) => [id, i]));
            items.sort((a, b) => (order.get(a.id!) ?? 0) - (order.get(b.id!) ?? 0));
          } else {
            const qy = query(collection(db, 'products'), where('dropId', '==', d.id));
            const snap = await getDocs(qy);
            items = snap.docs.map(p => ({ id: p.id, ...p.data() } as Product));
          }

          // public only
          items = items.filter(p => (p as any).active === true);

          results.push({ drop, items });
        }

        setDrops(results);
      } catch (e: any) {
        console.error(e);
        setError(e?.message || 'Failed to load drops.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const CLOUD_BORDER = 26;

  return (
    <CloudMain
      as="main"
      className="min-h-screen w-full overflow-visible flex items-start justify-center"
      cloudColor="#ffffff"
      outsideBg="transparent"
      radius={40}
      border={CLOUD_BORDER}
      baseFrequency={0.012}
      numOctaves={3}
      noiseSeed={2025}
      displacementScale={36}
      shadowOpacity={0.2}
      role="main"
    >
      {/* Content directly in the cloud so it can grow with content */}
      <div
        className="
          box-border
          w-full
          max-w-7xl
          px-4 md:px-8
          pt-10 pb-14
          text-black
          space-y-14
        "
        style={{ paddingLeft: CLOUD_BORDER, paddingRight: CLOUD_BORDER }}
      >
        {loading && <p>Loading…</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && drops.length === 0 && (
          <>
            <h1 className="text-2xl font-extrabold">No Live Drops</h1>
            <p className="text-gray-700 mt-2">Check back soon.</p>
          </>
        )}

        {drops.map(({ drop, items }) => (
          <section key={drop.id}>
            <header className="mb-6">
              <h2 className="text-2xl md:text-3xl font-extrabold">{drop.name}</h2>
              {drop.description && (
                <p className="text-gray-700 mt-2 max-w-3xl">{drop.description}</p>
              )}
            </header>

            {items.length > 0 ? (
              /* Reference-like grid:
                 - sm: 2 per row (small--one-half)
                 - lg: 3 per row
                 - xl: 5 per row (medium-up--one-fifth)
              */
              <ul
                role="list"
                className="
                  grid
                  grid-cols-2
                  md:grid-cols-3
                  xl:grid-cols-5
                  gap-x-6 gap-y-10
                "
              >
                {items.map((p) => (
                  <li key={p.id || p.slug} className="grid__item">
                    <div className="product-card group">
                      {/* Full-card link hit area (if ProductCard doesn't include it) */}
                      {/* You can wrap ProductCard with a Link if you need a link; leaving to ProductCard if it already links. */}

                      {/* Image wrapper ~195px square like reference */}
                      <div
                        className="
                          product-card__image-with-placeholder-wrapper
                          flex items-center justify-center
                        "
                      >
                        <div
                          className="
                            product-card__image-wrapper
                            w-[195px] h-[195px] mx-auto
                            rounded-xl bg-white shadow
                            overflow-hidden
                            p-0.5
                            /* force any images inside to fill the square */
                            [&_img]:w-full
                            [&_img]:h-full
                            [&_img]:object-contain
                            [&_img]:block
                          "
                        >
                          {/* Render your existing ProductCard; its internal img will be sized by the container selectors above */}
                          <ProductCard product={p} />
                        </div>
                      </div>

                      {/* Title / Price area — keep compact like the reference */}
                      <div className="mt-3">
                        {/* If ProductCard already renders title/price, you can hide them there
                            and reproduce here, or just let ProductCard render them.
                            Keeping it minimal here to avoid duplication. */}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-700">No products in this drop yet.</p>
            )}
          </section>
        ))}

        {/* tiny spacer so CloudMain's ResizeObserver catches final height after images load */}
        <div className="h-2" />
      </div>
    </CloudMain>
  );
}
