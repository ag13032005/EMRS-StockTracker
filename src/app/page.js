'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div className="loading-container" style={{ minHeight: '100vh' }}>
      <div className="spinner spinner-lg"></div>
      <p className="loading-text">Loading EMRS StockTrack...</p>
    </div>
  );
}
