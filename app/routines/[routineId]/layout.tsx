import type { Metadata } from 'next';

// Without this, one saved routine would inherit the routines list's title and
// canonical address from the layout above.
export const metadata: Metadata = { title: 'Live Elevated', alternates: {} };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
