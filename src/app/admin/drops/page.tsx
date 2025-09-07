'use client';

import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp,
  updateDoc, writeBatch
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import CloudMain from '@/components/CloudMain';

type DropStatus = 'draft' | 'live' | 'archived';
type DropDoc = {
  name: string;
  description?: string;
  status: DropStatus;
  productIds: string[];
  createdAt?: any;
  publishedAt?: any;
  archivedAt?: any;
};

type Product = {
  id: string;
  name: string;
  price?: number;
  active?: boolean;
  createdAt?: any;
};

export default function AdminDropsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [drops, setDrops] = useState<{ id: string; data: DropDoc }[]>([]);
  const [currentDropId, setCurrentDropId] = useState<string | null>(null);
  const [currentDrop, setCurrentDrop] = useState<DropDoc | null>(null);

  // form
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  // search
  const [search, setSearch] = useState('');

  // --- AUTH ---
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u);
      setIsAdmin(u?.uid === 'lTEoZWwcqTdk0E1PatKRUSAkweG2'); // replace if needed
    });
    return () => unsub();
  }, []);

  // --- LOAD DATA ---
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        // PRODUCTS
        // PRODUCTS
        let pSnap;
        try {
        pSnap = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc')));
        } catch {
        pSnap = await getDocs(collection(db, 'products'));
        }
        const p = pSnap.docs.map(d => {
        const { id: _ignore, ...rest } = (d.data() as any); // <-- strip id if present
        return { id: d.id, ...(rest as Omit<Product, 'id'>) };
        });
        setProducts(p);


        // DROPS
        let dSnap;
        try {
          dSnap = await getDocs(query(collection(db, 'drops'), orderBy('createdAt', 'desc')));
        } catch (e: any) {
          console.warn('Drops ordered query failed, falling back:', e?.message);
          dSnap = await getDocs(collection(db, 'drops')); // fallback
        }
        const d = dSnap.docs.map(d => ({ id: d.id, data: d.data() as DropDoc }));
        if (!cancelled) setDrops(d);
      } catch (e: any) {
        console.error(e);
        if (!cancelled) setErr(e?.message ?? String(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isAdmin]);

  // when a drop is chosen, load it
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!currentDropId) {
        setCurrentDrop(null);
        return;
      }
      try {
        const ref = doc(db, 'drops', currentDropId);
        const snap = await getDoc(ref);
        if (snap.exists() && !cancelled) setCurrentDrop(snap.data() as DropDoc);
      } catch (e: any) {
        console.error(e);
        if (!cancelled) setErr(e?.message ?? String(e));
      }
    })();
    return () => { cancelled = true; };
  }, [currentDropId]);

  // derived lists
  const availableProducts = useMemo(() => {
    if (!currentDrop) return products;
    const chosen = new Set(currentDrop.productIds);
    return products.filter(p =>
      !chosen.has(p.id) &&
      (search.trim() ? (p.name?.toLowerCase().includes(search.toLowerCase())) : true)
    );
  }, [products, currentDrop, search]);

  const chosenProducts = useMemo(() => {
    if (!currentDrop) return [];
    const map = new Map(products.map(p => [p.id, p]));
    return currentDrop.productIds.map(id => map.get(id)).filter(Boolean) as Product[];
  }, [products, currentDrop]);

  // helpers
  const move = (idx: number, dir: -1 | 1) => {
    if (!currentDrop) return;
    const next = [...currentDrop.productIds];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setCurrentDrop({ ...currentDrop, productIds: next });
  };

  const removeAt = (idx: number) => {
    if (!currentDrop) return;
    const next = [...currentDrop.productIds];
    next.splice(idx, 1);
    setCurrentDrop({ ...currentDrop, productIds: next });
  };

  const addProduct = (id: string) => {
    if (!currentDrop) return;
    if (currentDrop.productIds.includes(id)) return;
    setCurrentDrop({ ...currentDrop, productIds: [...currentDrop.productIds, id] });
  };

  // actions
  const refreshDrops = async () => {
    try {
      let dSnap;
      try {
        dSnap = await getDocs(query(collection(db, 'drops'), orderBy('createdAt', 'desc')));
      } catch {
        dSnap = await getDocs(collection(db, 'drops'));
      }
      setDrops(dSnap.docs.map(d => ({ id: d.id, data: d.data() as DropDoc })));
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    }
  };

  const createDrop = async () => {
    if (!newName.trim()) {
      alert('Give the drop a name.');
      return;
    }
    try {
      const docRef = await addDoc(collection(db, 'drops'), {
        name: newName.trim(),
        description: newDesc.trim() || '',
        status: 'draft' as DropStatus,
        productIds: [],
        createdAt: serverTimestamp(),
      });
      setNewName('');
      setNewDesc('');
      setCurrentDropId(docRef.id);
      await refreshDrops();
    } catch (e: any) {
      console.error(e);
      setErr(e?.message ?? String(e));
      alert('Failed to create drop. Check Firestore rules/permissions in console.');
    }
  };

  const saveDraft = async () => {
    if (!currentDropId || !currentDrop) return;
    try {
      await updateDoc(doc(db, 'drops', currentDropId), {
        name: currentDrop.name,
        description: currentDrop.description || '',
        productIds: currentDrop.productIds,
        status: currentDrop.status,
        updatedAt: serverTimestamp(),
      });
      alert('Draft saved.');
      await refreshDrops();
    } catch (e: any) {
      console.error(e);
      setErr(e?.message ?? String(e));
      alert('Failed to save draft.');
    }
  };

  const publishDrop = async () => {
    if (!currentDropId || !currentDrop) return;
    if (currentDrop.productIds.length === 0) {
      alert('Add at least one product.');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const pid of currentDrop.productIds) {
        batch.update(doc(db, 'products', pid), {
          active: true,
          createdAt: serverTimestamp(),
          dropId: currentDropId,
        });
      }
      batch.update(doc(db, 'drops', currentDropId), {
        status: 'live',
        publishedAt: serverTimestamp(),
      });
      await batch.commit();
      alert('Drop published!');
      await refreshDrops();
    } catch (e: any) {
      console.error(e);
      setErr(e?.message ?? String(e));
      alert('Failed to publish drop. Check product permissions.');
    }
  };

  const archiveDrop = async () => {
    if (!currentDropId || !currentDrop) return;
    if (!confirm('Archive this drop? This will also deactivate its products.')) return;
    try {
      const batch = writeBatch(db);
      for (const pid of currentDrop.productIds) {
        batch.update(doc(db, 'products', pid), { active: false });
      }
      batch.update(doc(db, 'drops', currentDropId), {
        status: 'archived',
        archivedAt: serverTimestamp(),
      });
      await batch.commit();
      alert('Drop archived.');
      await refreshDrops();
    } catch (e: any) {
      console.error(e);
      setErr(e?.message ?? String(e));
      alert('Failed to archive drop.');
    }
  };

  // --- GUARDS ---
  if (!user) {
    return (
      <CloudMain as="main" className="min-h-screen flex items-center justify-center" cloudColor="#ffffff" outsideBg="#000000">
        <p className="text-black">Signing you in…</p>
      </CloudMain>
    );
  }

  if (!isAdmin) {
    return (
      <CloudMain as="main" className="min-h-screen flex items-center justify-center" cloudColor="#ffffff" outsideBg="#000000">
        <p className="text-black">Not authorized.</p>
      </CloudMain>
    );
  }

  // --- UI ---
  return (
    <CloudMain
      as="main"
      className="min-h-screen flex items-start justify-center"
      cloudColor="#ffffff"
      outsideBg="transparent"
      radius={40}
      border={26}
      baseFrequency={0.012}
      numOctaves={3}
      noiseSeed={2025}
      displacementScale={36}
      shadowOpacity={0.2}
      role="main"
    >
      <div className="w-full max-w-6xl mx-auto px-4 py-35 text-black">
        <header className="mb-6">
          <h1 className="text-3xl font-extrabold">Admin · Drops</h1>
          <p className="text-gray-700">Create a drop, pick products, publish to store.</p>
        </header>

        {err && (
          <div className="mb-4 rounded-lg border border-red-300 bg-red-50 text-red-800 p-3">
            <div className="font-semibold">Error</div>
            <div className="text-sm break-words">{err}</div>
            <div className="text-xs mt-2 text-red-700">
              Tip: ensure Firestore rules allow reading <code>products</code> and reading/writing <code>drops</code> for your admin UID.
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-gray-700">Loading…</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT: Create / Select */}
            <section className="lg:col-span-1 space-y-6">
              <div className="p-4 rounded-2xl border border-gray-200 bg-white/70">
                <h2 className="font-bold mb-3">Create New Drop</h2>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded border px-3 py-2 mb-3"
                  placeholder="e.g. Fall Drop 01"
                />
                <label className="block text-sm font-medium mb-1">Description (optional)</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full rounded border px-3 py-2 mb-3"
                  placeholder="Tees, hoodies, and more…"
                  rows={3}
                />
                <button onClick={createDrop} className="bg-black text-white px-4 py-2 rounded font-bold">
                  Create Drop
                </button>
              </div>

              <div className="p-4 rounded-2xl border border-gray-200 bg-white/70">
                <h2 className="font-bold mb-3">Existing Drops</h2>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {drops.length === 0 ? (
                    <p className="text-gray-600 text-sm">No drops yet.</p>
                  ) : drops.map(d => (
                    <button
                      key={d.id}
                      onClick={() => setCurrentDropId(d.id)}
                      className={`w-full text-left px-3 py-2 rounded border ${
                        currentDropId === d.id ? 'bg-black text-white' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{d.data.name}</span>
                        <span className="text-xs uppercase tracking-wide opacity-70">{d.data.status}</span>
                      </div>
                      {d.data.description ? (
                        <p className="text-xs mt-1 text-gray-600">{d.data.description}</p>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* RIGHT: Builder */}
            <section className="lg:col-span-2">
              {!currentDrop ? (
                <div className="p-6 rounded-2xl border border-gray-200 bg-white/70 text-gray-700">
                  Select or create a drop to begin.
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Meta */}
                  <div className="p-4 rounded-2xl border border-gray-200 bg-white/70">
                    <div className="flex flex-col md:flex-row md:items-end gap-4">
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">Drop Name</label>
                        <input
                          value={currentDrop.name}
                          onChange={(e) => setCurrentDrop({ ...currentDrop, name: e.target.value })}
                          className="w-full rounded border px-3 py-2"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <input
                          value={currentDrop.description || ''}
                          onChange={(e) => setCurrentDrop({ ...currentDrop, description: e.target.value })}
                          className="w-full rounded border px-3 py-2"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase tracking-wide opacity-70">Status:</span>
                        <span className="text-xs px-2 py-1 rounded bg-gray-900 text-white">{currentDrop.status}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button onClick={saveDraft} className="px-4 py-2 rounded border font-medium">Save Draft</button>
                      <button
                        onClick={publishDrop}
                        className="px-4 py-2 rounded font-bold text-white bg-black"
                        disabled={currentDrop.status === 'live'}
                        title={currentDrop.status === 'live' ? 'Already live' : 'Publish now'}
                      >
                        Publish Drop
                      </button>
                      <button
                        onClick={archiveDrop}
                        className="px-4 py-2 rounded font-medium border border-red-300 text-red-700"
                        disabled={currentDrop.status === 'archived'}
                        title={currentDrop.status === 'archived' ? 'Already archived' : 'Archive'}
                      >
                        Archive
                      </button>
                    </div>
                  </div>

                  {/* Selected products */}
                  <div className="p-4 rounded-2xl border border-gray-200 bg-white/70">
                    <h3 className="font-bold mb-3">Products in this drop ({chosenProducts.length})</h3>
                    {chosenProducts.length === 0 ? (
                      <p className="text-gray-600">No products selected yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {chosenProducts.map((p, i) => (
                          <li key={p.id} className="flex items-center gap-3 p-2 rounded border bg-white">
                            <div className="w-8 text-xs text-gray-500">#{i + 1}</div>
                            <div className="flex-1">
                              <div className="font-medium">{p.name}</div>
                              {p.price != null && <div className="text-xs text-gray-500">${p.price}</div>}
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => move(i, -1)} className="px-2 py-1 rounded border text-xs">↑</button>
                              <button onClick={() => move(i, 1)} className="px-2 py-1 rounded border text-xs">↓</button>
                              <button onClick={() => removeAt(i)} className="px-2 py-1 rounded border border-red-300 text-red-700 text-xs">Remove</button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Available products */}
                  <div className="p-4 rounded-2xl border border-gray-200 bg-white/70">
                    <div className="flex items-end justify-between gap-4 mb-3">
                      <h3 className="font-bold">Available products</h3>
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search…"
                        className="rounded border px-3 py-2"
                      />
                    </div>
                    {availableProducts.length === 0 ? (
                      <p className="text-gray-600">No products match.</p>
                    ) : (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {availableProducts.map(p => (
                          <li key={p.id} className="flex items-center justify-between p-2 rounded border bg-white">
                            <div className="truncate pr-2">
                              <div className="font-medium">{p.name}</div>
                              {p.price != null && <div className="text-xs text-gray-500">${p.price}</div>}
                            </div>
                            <button onClick={() => addProduct(p.id)} className="px-3 py-1 rounded bg-black text-white text-sm font-bold">
                              Add
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </CloudMain>
  );
}
