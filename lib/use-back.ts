'use client';

import { useRouter } from 'next/navigation';

/**
 * 返回上一页：有浏览历史就回退（回到“来的那个页面”），
 * 直接打开/刷新进来的情况则回退到指定页面。
 */
export function useGoBack(fallback: string) {
  const router = useRouter();

  return () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallback);
    }
  };
}
