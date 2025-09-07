import Image from 'next/image';
import Link from 'next/link';
import type { Product } from './types';

export default function ProductCard({ product }: { product: Product }) {
  const front = product.frontImageUrl || product.imageUrl; // fallback if you had old field
  const back  = product.backImageUrl;

  return (
    <Link href={`/product/${product.slug}`} className="block group">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white/5">
        {/* Front */}
        {front && (
          <Image
            src={front}
            alt={`${product.name} front`}
            fill
            className={`object-cover transition-opacity duration-300 ${back ? 'group-hover:opacity-0' : ''}`}
          />
        )}
        {/* Back on hover */}
        {back && (
          <Image
            src={back}
            alt={`${product.name} back`}
            fill
            className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        )}
      </div>
      <div className="mt-3 text-white">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{product.name}</h3>
          <span>${Number(product.price).toFixed(2)}</span>
        </div>
      </div>
    </Link>
  );
}
