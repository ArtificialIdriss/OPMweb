'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import Image from 'next/image';

type Product = {
  name: string;
  slug: string;
  price: number;
  description: string;
  sizes?: string[];
  frontImageUrl?: string;
  backImageUrl?: string;
  gallery?: string[];
};

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>(); // ← get slug here
  const [product, setProduct] = useState<Product | null>(null);
  const [activeImg, setActiveImg] = useState<string>('');

  useEffect(() => {
    if (!slug) return;
    (async () => {
      const qy = query(collection(db, 'products'), where('slug', '==', slug), limit(1));
      const snap = await getDocs(qy);
      const data = snap.docs[0]?.data() as Product | undefined;
      if (data) {
        setProduct(data);
        const imgs = [
          data.frontImageUrl,
          data.backImageUrl,
          ...(Array.isArray(data.gallery) ? data.gallery : []),
        ].filter(Boolean) as string[];
        setActiveImg(imgs[0] || '');
      }
    })();
  }, [slug]);

  if (!product) {
    return <main className="px-4 py-10 text-white">Loading…</main>;
  }

  const images: string[] = [
    product.frontImageUrl,
    product.backImageUrl,
    ...(product.gallery || []),
  ].filter(Boolean) as string[];

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Main image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white/5">
          {activeImg && (
            <Image key={activeImg} src={activeImg} alt={product.name} fill className="object-cover" />
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl font-extrabold mb-2">{product.name}</h1>
          <div className="text-xl mb-4">${Number(product.price).toFixed(2)}</div>
          <p className="text-gray-300 mb-6">{product.description}</p>

          {Array.isArray(product.sizes) && product.sizes.length > 0 && (
            <div className="flex gap-2 mb-6">
              {product.sizes.map((s) => (
                <button key={s} className="px-3 py-2 rounded bg:white bg-white text-black font-semibold hover:bg-gray-200">
                  {s}
                </button>
              ))}
            </div>
          )}

          <button className="px-5 py-3 rounded bg-white text-black font-semibold hover:bg-gray-200">
            Add to Cart (stub)
          </button>
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-8 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(src)}
              className={`relative aspect-square overflow-hidden rounded border ${
                activeImg === src ? 'border-white' : 'border-transparent'
              } hover:border-white/60`}
            >
              <Image src={src} alt={`thumb-${i}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
