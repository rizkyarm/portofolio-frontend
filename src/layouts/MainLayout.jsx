import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import PageTransition from '../components/animations/PageTransition';

export default function MainLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="wf relative min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-300">
      <svg className="wf-sprite" aria-hidden="true" focusable="false">
        <symbol id="i-arrow" viewBox="0 0 20 20">
          <path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" />
        </symbol>
        <symbol id="i-arrow-ne" viewBox="0 0 20 20">
          <path d="M5.5 14.5l9-9M7.5 5.5h7v7" />
        </symbol>
      </svg>

      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[100] -translate-y-[160%] focus:translate-y-0 transition-transform duration-200 px-4 py-2.5 rounded-full bg-[#232B28] text-[#F5F2EC] text-sm font-semibold"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>
      <div className="md:hidden h-20" />
    </div>
  );
}
