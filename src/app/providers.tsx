'use client';

/**
 * アプリケーション全体のプロバイダー
 */

import { Provider as JotaiProvider } from 'jotai';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return <JotaiProvider>{children}</JotaiProvider>;
}
