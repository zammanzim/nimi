import { useCallback, useEffect, useState } from 'react';

export type PageRoute = '/' | '/profile' | '/projects' | '/gallery' | '/contact';

const VALID_ROUTES: PageRoute[] = ['/', '/profile', '/projects', '/gallery', '/contact'];

function normalizePath(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/profil' || clean === '/about') return '/profile';
  if (clean === '/galeri' || clean === '/lab') return '/gallery';
  if (clean === '/kontak') return '/contact';
  return (VALID_ROUTES.includes(clean as PageRoute) ? clean : '/') as PageRoute;
}

export function useHubRouter() {
  const [route, setRoute] = useState<PageRoute>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPop = () => {
      setRoute(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: PageRoute) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}
