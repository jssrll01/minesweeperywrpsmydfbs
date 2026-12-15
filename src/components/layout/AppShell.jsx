import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary.jsx';
import BottomNav from './BottomNav.jsx';
import Watchers from './Watchers.jsx';
import PageSkeleton from '../ui/Skeleton.jsx';

function variantFor(pathname) {
  if (pathname === '/') return 'home';
  if (pathname.indexOf('/stats') === 0 || pathname.indexOf('/history') === 0 || pathname.indexOf('/daily') === 0) return 'stats';
  if (pathname.indexOf('/settings') === 0 || pathname.indexOf('/about') === 0 || pathname.indexOf('/how-to-play') === 0) return 'settings';
  return 'list';
}

export default function AppShell() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [pathname]);

  return (
    <div className="app">
      <main className="app-main" ref={mainRef}>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageSkeleton variant={variantFor(pathname)} />}>
            <div className="page-enter" key={pathname}>
              <Outlet />
            </div>
          </Suspense>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <Watchers />
    </div>
  );
}
