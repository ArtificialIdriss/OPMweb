'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import CloudMain from '@/components/CloudMain';

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  const isAdmin = user?.uid === 'lTEoZWwcqTdk0E1PatKRUSAkweG2';

  return (
    <CloudMain
      as="main"
      className="min-h-screen flex items-center justify-center px-4"
      cloudColor="#ffffffff"
      outsideBg="transparent"
      radius={40}
      border={26}
      baseFrequency={0.012}
      numOctaves={3}
      noiseSeed={2025}
      displacementScale={36}
      shadowOpacity={0.2}
    >
      <div className="text-center max-w-2xl text-black">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6">Open Mnds</h1>
        <p className="text-lg md:text-xl text-gray-700 mb-8">
          A drop-based streetwear collective for the radically open-minded.
        </p>
        <button
          onClick={() => router.push('/store')}
          className="bg-black text-white px-6 py-3 rounded font-bold hover:opacity-90 transition"
        >
          View Past Drops
        </button>
      </div>
    </CloudMain>
  );
}
