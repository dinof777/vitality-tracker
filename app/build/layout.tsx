import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/build');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
