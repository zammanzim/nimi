import { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { OceanAuroraBackground } from './components/glass/OceanAuroraBackground';
import { NavbarPill } from './components/glass/NavbarPill';
import { FloatingDock } from './components/glass/FloatingDock';
import { CommandPalette } from './components/glass/CommandPalette';
import { PortfolioHome } from './pages/PortfolioHome';
import { ToolsHub } from './pages/ToolsHub';
import { TOOLS } from './tools/registry';

function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function ToolRouteView() {
  const { slug } = useParams<{ slug: string }>();
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return <Navigate to="/tools" replace />;
  const ToolComponent = tool.component;

  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-6 py-24 flex justify-center">
          <div className="ios-glass rounded-3xl px-6 py-4 text-sm text-cyan-200 animate-pulse">
            Memuat modul {tool.name}...
          </div>
        </div>
      }
    >
      <ToolComponent />
    </Suspense>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<PortfolioHome />} />
          <Route path="/tools" element={<ToolsHub />} />
          <Route path="/tools/:slug" element={<ToolRouteView />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

export default function App() {
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <BrowserRouter>
      <ScrollReset />
      <OceanAuroraBackground />
      <NavbarPill onOpenCommand={() => setCmdOpen(true)} />
      <AnimatedRoutes />
      <FloatingDock onOpenCommand={() => setCmdOpen(true)} />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </BrowserRouter>
  );
}
