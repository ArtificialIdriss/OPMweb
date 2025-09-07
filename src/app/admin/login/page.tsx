'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
//import Logo from '@/components/Logo';

export default function VaultPage() {
  const router = useRouter();
  const [dropLive, setDropLive] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [userIsAdmin, setUserIsAdmin] = useState(false);

  useEffect(() => {
    const fetchDropStatus = async () => {
      const docRef = doc(db, 'config', 'dropStatus');
      const docSnap = await getDoc(docRef);
      setDropLive(docSnap.exists() ? docSnap.data().dropLive : false);
    };

    const checkAdminRole = async (uid: string) => {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        setUserIsAdmin(userSnap.data().admin === true);
      }
    };

    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) checkAdminRole(user.uid);
    });

    fetchDropStatus();
    return () => unsub();
  }, []);

  const handleAccess = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password === 'openadmin' && userIsAdmin) {
      router.push('/admin');
    } else {
      setError('Invalid password or not authorized.');
    }
  };

  if (dropLive === null) return <p className="text-center p-10">Loading...</p>;

  if (dropLive) {
    router.push('/store');
    return null;
  }

  return (
    <main
        className="
        h-[calc(96vh-20rem)]
        -mt-12
        bg-black text-white
        flex items-center justify-center
        px-4 overflow-hidden
        pb-18 /* push it up by reducing bottom padding */
      "
    >
      <form onSubmit={handleAccess} className="w-full max-w-sm space-y-4">
        <input
          type="password"
          placeholder="Admin Password"
          className="w-full p-3 border border-gray-600 bg-black text-white rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          className="w-full bg-white text-black py-2 rounded font-semibold"
        >
          Enter Vault
        </button>
      </form>
    </main>
  );
}

    