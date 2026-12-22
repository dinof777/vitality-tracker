import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/setup');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
