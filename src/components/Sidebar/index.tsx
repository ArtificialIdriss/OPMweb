'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react';
import { User03Icon, Logout02Icon } from '@hugeicons/core-free-icons';
import { signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // ✅ Import shared Firebase instance

export default function Sidebar() {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  const closeSidebar = () => {
    sidebarRef.current?.classList.add('translate-x-full');
    sidebarRef.current?.classList.remove('translate-x-0');
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSidebar();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const goToProfile = () => {
    closeSidebar();
    router.push('/profile');
  };

  const handleLogout = () => {
    signOut(auth)
      .then(() => {
        closeSidebar();
        router.push('/')
        console.log('User signed out.');
      })
      .catch((error) => {
        console.error('Logout error:', error);
      });
  };

  const handleSignIn = () => {
    closeSidebar();
    router.push('/login'); // Adjust if needed
  };

  return (
    <div
      ref={sidebarRef}
      id="sidebar"
      className="fixed top-0 right-0 h-full w-64 bg-white text-black shadow-lg transform translate-x-full transition-transform duration-300 z-60 flex flex-col justify-between"
    >
      {/* Top bar */}
      <div>
        <div className="flex items-center justify-between p-4 border-b">
          <button
            onClick={goToProfile}
            className="hover:text-blue-500 transition-all"
            aria-label="Go to profile"
          >
            <HugeiconsIcon icon={User03Icon} size={36} />
          </button>

          <button
            onClick={closeSidebar}
            className="text-gray-600 hover:text-black text-xl font-bold"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Sidebar main links */}
        <ul className="p-4 space-y-2">
          <li className="hover:text-blue-500 cursor-pointer">Orders</li>
        </ul>
      </div>

      {/* Bottom: Auth button */}
      <div className="p-4 border-t">
        {user ? (
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 hover:text-blue-500 transition-colors"
          >
            <HugeiconsIcon icon={Logout02Icon} size={20} />
            <span>Logout</span>
          </button>
        ) : (
          <button
            onClick={handleSignIn}
            className="hover:text-blue-500 transition-colors"
          >
            Sign In
          </button>
        )}
      </div>
    </div>
  );
}
