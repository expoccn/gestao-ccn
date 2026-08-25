import type { ReactNode } from 'react';
import { MobileNav, Sidebar } from '@/components/dashboard/Sidebar';
import { Header, type HeaderFilterScope } from '@/components/dashboard/Header';

export function AppShell({ title, description, filterScope = 'all', children }: { title: string; description?: string | undefined; filterScope?: HeaderFilterScope | undefined; children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="min-w-0 flex-1 space-y-4 p-4 sm:p-5 xl:p-6">
        <MobileNav />
        <Header title={title} description={description} filterScope={filterScope} />
        {children}
      </main>
    </div>
  );
}
