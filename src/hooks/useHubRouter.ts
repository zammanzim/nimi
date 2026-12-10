import { useCallback, useEffect, useState } from 'react';

export type HubRoute =
  | '/'
  | '/about'
  | '/projects'
  | '/dashboard'
  | '/lab'
  | '/notes'
  | '/contact';

const VALID_ROUTES: HubRoute[] = [
  '/',
  '/about',
  '/projects',
  '/dashboard',
  '/lab',
  '/notes',
  '/contact',
];

function normalizePath(pathname: string): HubRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return (VALID_ROUTES.includes(clean as HubRoute) ? clean : '/') as HubRoute;
}

export function useHubRouter() {
  const [route, setRoute] = useState<HubRoute>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    const onPop = () => {
      setRoute(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: HubRoute) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}
