import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/plan');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
