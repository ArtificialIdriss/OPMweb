'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      try {
        await sendEmailVerification(cred.user);
        setNotice('Account created. Verification email sent — check your inbox.');
      } catch {
        setNotice('Account created. (Verification email could not be sent now.)');
      }
      router.push('/login');
    } catch (err: any) {
      setError(err?.message || 'Failed to create account.');
    } finally {
      setSubmitting(false);
    }
  };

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
      <div className="relative -mt-10 w-full max-w-md bg-white text-black rounded-2xl shadow-lg p-6 md:p-8">
        <h1 className="text-3xl font-extrabold text-center mb-2">Create Account</h1>
        <p className="text-center text-gray-600 mb-6">Join Open Mnds.</p>

        <form onSubmit={handleSignup} className="space-y-4">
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
              autoComplete="new-password"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 6 characters.</p>
          </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}
        {notice && <p className="text-green-600 text-sm">{notice}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 inline-flex items-center justify-center rounded-lg px-4 py-3 font-semibold bg-black text-white hover:bg-gray-900 disabled:opacity-60"
          >
            {submitting ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <div className="flex items-center justify-end mt-4">
          <Link href="/login" className="text-sm font-semibold text-black hover:opacity-80">
            Already have an account? Sign in →
          </Link>
        </div>
      </div>
    </main>
  );
}
