'use client';

import './globals.css';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserStar01Icon, InstagramIcon } from '@hugeicons/core-free-icons';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Sidebar from '@/components/Sidebar';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  const isAdmin = user?.uid === 'lTEoZWwcqTdk0E1PatKRUSAkweG2';

  return (
    <html lang="en">
      <body className={inter.className}>
        <div
          className="min-h-screen text-white relative flex flex-col bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/BrainBG2.png')",
            backgroundAttachment: 'fixed',
          }}
        >
          {/* Sidebar toggle button */}
          <button
            onClick={() => {
              const sidebar = document.getElementById('sidebar');
              if (sidebar) {
                sidebar.classList.remove('translate-x-full');
                sidebar.classList.add('translate-x-0');
              }
            }}
            className="fixed top-4 right-4 z-40 p-2 hover:opacity-80"
          >
            <Image
              src="/images/toonBrain.jpg"
              alt="Menu"
              width={50}
              height={50}
              className="rounded-full border-2 border-white"
            />
          </button>

          {/* Admin Button */}
          {isAdmin && (
            <button
              onClick={() => router.push('/admin/login')}
              className="fixed top-4 left-4 z-50 p-2 hover:text-yellow-300 transition-colors"
              aria-label="Admin access"
            >
              <HugeiconsIcon icon={UserStar01Icon} size={32} />
            </button>
          )}

          {/* Rotating Logo (zoomed & cropped) + Shop Button */}

{/* Rotating Logo (big), with a smaller clickable hitbox */}
<div className="flex flex-col items-center mt-2 mb-2">
  <div className="relative w-64 h-64 md:w-80 md:h-60 mb-3">
    {/* Big logo image */}
    <Image
      src="/sprites/OPM_logo.gif"
      alt="Open Mnds Logo"
      fill
      className="object-cover scale-[2] animate-spin-slow pointer-events-none"
      priority
    />

    {/* Smaller square clickable area */}
    <Link
      href="/"
      aria-label="Go to homepage"
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
                 block w-40 h-40 md:w-56 md:h-56"
    >
      <span className="sr-only">Home</span>
    </Link>
  </div>

  <Link
    href="/shop"
    className="mt-1 px-5 py-2 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors"
  >
    Shop
  </Link>
</div>



          {/* Sidebar + Page Content */}
          <Sidebar />
          <main className="flex-1 px-4">{children}</main>

          {/* Footer */}
          <footer className="w-full border-t border-gray-800 bg-black/50 mt-8">
            <div className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-center gap-8 text-sm">
              <a
                href="https://www.instagram.com/open.mnds/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-300 hover:text-white"
              >
                <HugeiconsIcon icon={InstagramIcon} size={32} />
              </a>
              <Link
                href="/info"
                className="text-gray-300 hover:text-white underline underline-offset-4"
              >
                Info
              </Link>
              <Link
                href="/contact"
                className="text-gray-300 hover:text-white underline underline-offset-4"
              >
                Contact
              </Link>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
