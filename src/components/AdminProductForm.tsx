'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { db, storage } from '@/lib/firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';

type InventoryMap = Record<string, number>;

const CATEGORIES = ['hoodies','t-shirts','shorts','pants','hats','accessories'];
const SIZE_OPTIONS = ['XS','S','M','L','XL','XXL'];

const slugify = (input: string) =>
  input.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function AdminProductForm() {
  const router = useRouter();

  // form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [sizes, setSizes] = useState<string[]>([]);
  const [inventory, setInventory] = useState<InventoryMap>({});
  const [active, setActive] = useState(true);

  // images (front/back + gallery)
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile]   = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  // previews
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview]   = useState('');
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  // upload progress
  const [uploadPct, setUploadPct] = useState(0);

  // ux
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Detail preview main image
  const allPreviewImages = useMemo(() => {
    return [frontPreview, backPreview, ...galleryPreviews].filter(Boolean);
  }, [frontPreview, backPreview, galleryPreviews]);
  const [activeImg, setActiveImg] = useState<string>('');
  useEffect(() => {
    setActiveImg(allPreviewImages[0] || '');
  }, [allPreviewImages]);

  // auto-slug
  const autoSlug = useMemo(() => slugify(name), [name]);
  useEffect(() => {
    if (!slug || slug === slugify(slug)) setSlug(autoSlug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSlug]);

  // previews
  useEffect(() => {
    setFrontPreview(frontFile ? URL.createObjectURL(frontFile) : '');
    return () => { if (frontPreview) URL.revokeObjectURL(frontPreview); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frontFile]);

  useEffect(() => {
    setBackPreview(backFile ? URL.createObjectURL(backFile) : '');
    return () => { if (backPreview) URL.revokeObjectURL(backPreview); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backFile]);

  useEffect(() => {
    // cleanup old
    galleryPreviews.forEach((u) => URL.revokeObjectURL(u as any));
    const urls = galleryFiles.map((f) => URL.createObjectURL(f));
    setGalleryPreviews(urls);
    return () => { urls.forEach((u) => URL.revokeObjectURL(u)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [galleryFiles]);

  const toggleSize = (s: string) => {
    setSizes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
    setInventory((prev) => (prev[s] == null ? { ...prev, [s]: 0 } : prev));
  };
  const setInventoryFor = (s: string, val: number) =>
    setInventory((prev) => ({ ...prev, [s]: val < 0 ? 0 : val }));

  async function ensureUniqueSlug(sl: string) {
    const qy = query(collection(db, 'products'), where('slug', '==', sl));
    const snap = await getDocs(qy);
    return snap.empty; // true if unique
  }

  const uploadOne = (file: File, path: string) =>
    new Promise<string>((resolve, reject) => {
      const storageRef = ref(storage, path);
      const task = uploadBytesResumable(storageRef, file);
      task.on(
        'state_changed',
        (snap) => {
          if (snap.totalBytes) {
            setUploadPct(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
          }
        },
        (err) => reject(err),
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        }
      );
    });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (!name.trim()) throw new Error('Name is required.');
      if (price === '' || Number(price) < 0) throw new Error('Price must be a positive number.');

      const finalSlug = slugify(slug || name);
      if (!finalSlug) throw new Error('Slug is required.');
      if (!(await ensureUniqueSlug(finalSlug))) throw new Error('Slug already exists. Please change it.');

      const base = `products/${finalSlug}`;
      let frontImageUrl = '';
      let backImageUrl  = '';
      let gallery: string[] = [];

      if (frontFile) frontImageUrl = await uploadOne(frontFile, `${base}/front-${Date.now()}-${frontFile.name}`);
      if (backFile)  backImageUrl  = await uploadOne(backFile,  `${base}/back-${Date.now()}-${backFile.name}`);
      if (galleryFiles.length) {
        for (const f of galleryFiles) {
          const u = await uploadOne(f, `${base}/gallery/${Date.now()}-${f.name}`);
          gallery.push(u);
        }
      }

      const docData = {
        name: name.trim(),
        slug: finalSlug,
        price: Number(price),
        category,
        description: description.trim(),
        sizes,
        inventory,
        active,
        frontImageUrl,
        backImageUrl,
        gallery,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'products'), docData);
      router.push('/admin/products');
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm text-white/80">Name</span>
            <input
              className="mt-1 w-full rounded border p-2 text-black"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tribal Hoodie"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm text-white/80">Slug</span>
            <input
              className="mt-1 w-full rounded border p-2 text-black"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={autoSlug || 'tribal-hoodie'}
            />
            <p className="text-xs text-white/50 mt-1">URL: /product/{slug || autoSlug}</p>
          </label>

          <label className="block">
            <span className="text-sm text-white/80">Price (USD)</span>
            <input
              type="number"
              step="0.01"
              min="0"
              className="mt-1 w-full rounded border p-2 text-black"
              value={price}
              onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="85"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm text-white/80">Category</span>
            <select
              className="mt-1 w-full rounded border p-2 text-black"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Description */}
        <label className="block">
          <span className="text-sm text-white/80">Description</span>
          <textarea
            rows={4}
            className="mt-1 w-full rounded border p-2 text-black"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Heavyweight cotton hoodie with screen print…"
          />
        </label>

        {/* Sizes & Inventory */}
        <div className="space-y-3">
          <span className="text-sm text-white/80 block">Sizes</span>
          <div className="flex flex-wrap gap-3">
            {SIZE_OPTIONS.map((s) => (
              <label key={s} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={sizes.includes(s)}
                  onChange={() => toggleSize(s)}
                />
                <span>{s}</span>
              </label>
            ))}
          </div>

          {sizes.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {sizes.map((s) => (
                <label key={s} className="block">
                  <span className="text-xs text-white/70">Inventory {s}</span>
                  <input
                    type="number"
                    min={0}
                    className="mt-1 w-full rounded border p-2 text-black"
                    value={inventory[s] ?? 0}
                    onChange={(e) => setInventoryFor(s, Number(e.target.value))}
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Images */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {/* Front */}
          <div>
            <span className="text-sm text-white/80 block mb-2">Front Image</span>
            <input type="file" accept="image/*" onChange={e => setFrontFile(e.target.files?.[0] || null)} />
            {frontPreview && (
              <div className="relative mt-2 aspect-square w-full max-w-[220px] overflow-hidden rounded-lg bg-white/5">
                <Image src={frontPreview} alt="Front preview" fill className="object-cover" />
              </div>
            )}
          </div>

          {/* Back */}
          <div>
            <span className="text-sm text-white/80 block mb-2">Back Image</span>
            <input type="file" accept="image/*" onChange={e => setBackFile(e.target.files?.[0] || null)} />
            {backPreview && (
              <div className="relative mt-2 aspect-square w-full max-w-[220px] overflow-hidden rounded-lg bg-white/5">
                <Image src={backPreview} alt="Back preview" fill className="object-cover" />
              </div>
            )}
          </div>

          {/* Gallery */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
              if (files.length) setGalleryFiles((prev) => [...prev, ...files]);
            }}
            className="rounded border border-dashed border-white/20 p-3"
          >
            <span className="text-sm text-white/80 block mb-2">Gallery (multiple)</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (!files.length) return;
                setGalleryFiles((prev) => [...prev, ...files]); // append
                e.currentTarget.value = '';
              }}
            />
            {galleryPreviews.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2 max-w-[360px]">
                {galleryPreviews.map((src, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded bg-white/5">
                    <Image src={src} alt={`Gallery ${i}`} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setGalleryFiles(prev => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 px-2 py-1 text-xs rounded bg-black/70 text-white hover:bg-black"
                      aria-label="Remove image"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {uploadPct > 0 && uploadPct < 100 && (
          <div className="text-xs text-white/70">Uploading… {uploadPct}%</div>
        )}

        {/* Visibility */}
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span className="text-sm text-white/80">Active (visible in store)</span>
        </label>

        {/* Errors */}
        {error && <p className="text-red-400 text-sm">{error}</p>}

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded bg-white text-black font-semibold hover:bg-gray-200 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Create Product'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2 rounded border border-white/30 hover:bg-white/10 transition"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* PREVIEW */}
      <section className="mt-10">
        <h2 className="text-xl font-bold mb-4 text-white">Live Preview</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card (Store grid) */}
          <div>
            <h3 className="text-sm text-white/70 mb-2">Store Card Preview (hover to see back)</h3>
            <div className="block group w-full max-w-sm">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white/5">
                {/* front */}
                {frontPreview ? (
                  <Image
                    src={frontPreview}
                    alt={`${name || 'Product'} front`}
                    fill
                    className={`object-cover transition-opacity duration-300 ${backPreview ? 'group-hover:opacity-0' : ''}`}
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-white/40">Front image</div>
                )}
                {/* back */}
                {backPreview && (
                  <Image
                    src={backPreview}
                    alt={`${name || 'Product'} back`}
                    fill
                    className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                )}
              </div>
              <div className="mt-3 text-white">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">{name || 'Product name'}</h4>
                  <span>${(price === '' ? 0 : Number(price)).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detail Page */}
          <div>
            <h3 className="text-sm text-white/70 mb-2">Product Page Preview</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* main image */}
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white/5">
                {activeImg ? (
                  <Image key={activeImg} src={activeImg} alt={name || 'Product'} fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-white/40">Add images to preview</div>
                )}
              </div>

              {/* details */}
              <div>
                <h1 className="text-2xl font-extrabold mb-2">{name || 'Product name'}</h1>
                <div className="text-lg mb-3">
                  ${(price === '' ? 0 : Number(price)).toFixed(2)}
                </div>
                <p className="text-white/80 mb-4 min-h-[3rem]">
                  {description || 'Product description goes here…'}
                </p>

                {sizes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {sizes.map((s) => (
                      <button key={s} className="px-3 py-2 rounded bg-white text-black font-semibold hover:bg-gray-200">
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <button className="px-5 py-3 rounded bg-white text-black font-semibold hover:bg-gray-200">
                  Add to Cart (preview)
                </button>
              </div>
            </div>

            {/* thumbs */}
            {allPreviewImages.length > 1 && (
              <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {allPreviewImages.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(src)}
                    className={`relative aspect-square overflow-hidden rounded border ${activeImg===src ? 'border-white' : 'border-transparent'} hover:border-white/60`}
                  >
                    <Image src={src} alt={`thumb-${i}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
