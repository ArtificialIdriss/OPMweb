'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAdmin } from '@/hooks/useAdmin';

export default function AdminSectionLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, loading } = useAdmin();

  useEffect(() => {
    if (loading) return;
    // Not signed in → send to login, preserve return path
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    // Signed in but not admin → send home
    if (isAdmin === false) {
      router.replace('/');
    }
  }, [loading, user, isAdmin, pathname, router]);

  if (loading || !user || isAdmin === false) {
    return (
      <main className="min-h-[50vh] flex items-center justify-center text-white">
        Checking access…
      </main>
    );
  }

  // user is admin
  return <>{children}</>;
}
