import { useCallback, useEffect, useState } from 'react';

export function useSiteRoute() {
  const [pathname, setPathname] = useState(() => window.location.pathname || '/');

  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname || '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    if (window.location.pathname !== to) {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const projectSlug = pathname.startsWith('/project/')
    ? pathname.replace('/project/', '').replace(/\/+$/, '')
    : null;

  return { pathname, projectSlug, navigate };
}
