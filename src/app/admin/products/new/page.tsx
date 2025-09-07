// src/app/admin/products/new/page.tsx
'use client';

import AdminProductForm from '@/components/AdminProductForm';

export default function AdminNewProductPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-10 text-white">
      <h1 className="text-3xl font-extrabold mb-6">Add Product</h1>
      <AdminProductForm />
    </main>
  );
}
