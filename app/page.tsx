'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    router.replace(token ? '/dashboard' : '/login');
  }, [router]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div className="brand-mark" style={{ width: 56, height: 56, fontSize: 24, animation: 'pulseGlow 2.4s ease-in-out infinite' }}>
        智
      </div>
      <div style={{ color: 'var(--text-3)', letterSpacing: 3, fontSize: 12 }}>EDUMIND AI · 正在进入学习空间</div>
    </div>
  );
}
