'use client';

import { useEffect, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserStar01Icon } from '@hugeicons/core-free-icons';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  const isAdmin = user?.uid === 'lTEoZWwcqTdk0E1PatKRUSAkweG2'; // Replace if needed

  return (
    <main className="relative min-h-screen bg-black text-white flex items-center justify-center px-4">


      {/* Main content */}
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6">
          Open Mnds
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-8">
          A drop-based streetwear collective for the radically open-minded.
        </p>

        <button
          onClick={() => router.push('/store')}
          className="bg-white text-black px-6 py-3 rounded font-bold hover:bg-gray-200 transition"
        >
          View Past Drops
        </button>
      </div>
    </main>
  );
}
