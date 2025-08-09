'use client';

import Image from 'next/image';

export default function SidebarToggle() {
  const handleToggle = () => {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.classList.remove('translate-x-full');
      sidebar.classList.add('translate-x-0');
    }
  };

  return (
    <button
      onClick={handleToggle}
      className="sticky top-4 right-4 z-50 p-2 bg-transparent hover:opacity-80"
    >
      <Image
        src="/images/toonBrain.jpg"
        alt="Menu"
        width={50}
        height={50}
        className="rounded-full border-2 border-white"
      />
    </button>
  );
}
