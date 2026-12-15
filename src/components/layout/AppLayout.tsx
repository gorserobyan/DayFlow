import { Outlet, useLocation } from 'react-router';
import { useEffect } from 'react';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';
import { Sidebar } from './Sidebar';
import { MobileHeader, MobileTabBar } from './MobileNav';

export function AppLayout() {
  useAppBootstrap();
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo?.(0, 0), [pathname]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-10 lg:px-10 lg:pt-10">
          <Outlet />
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
