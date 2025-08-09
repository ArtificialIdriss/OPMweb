'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push('/'); // redirect after sign in
    } catch (err: any) {
      setError(err?.message || 'Failed to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email above, then click “Forgot password?”.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice('Password reset email sent. Check your inbox (and spam).');
    } catch (err: any) {
      setError(err?.message || 'Could not send reset email.');
    }
  };

  return (
<main
  className="
    h-[calc(100vh-5rem)]   /* viewport minus layout pt-20 (5rem) */
    -mt-20                 /* cancel the layout's pt-20 push-down */
    bg-black text-white
    grid place-items-center
    px-4 overflow-hidden
  "
>
  <div className="w-full max-w-md bg-white text-black rounded-2xl shadow-lg p-6 md:p-8">
        <h1 className="text-3xl font-extrabold text-center mb-2">Sign In</h1>
        <p className="text-center text-gray-600 mb-6">
          Welcome back to Open Mnds.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black/70"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black/70"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {notice && <p className="text-green-600 text-sm">{notice}</p>}

          {/* Sign In button centered */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 inline-flex items-center justify-center rounded-lg px-4 py-3 font-semibold bg-black text-white hover:bg-gray-900 disabled:opacity-60"
          >
            {submitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4">
          <button
            type="button"
            onClick={handleForgot}
            className="text-sm text-gray-700 hover:text-black underline underline-offset-2"
          >
            Forgot password?
          </button>

          <Link
            href="/signup"
            className="text-sm font-semibold text-black hover:opacity-80"
          >
            Create account →
          </Link>
        </div>
      </div>
    </main>
  );
}
