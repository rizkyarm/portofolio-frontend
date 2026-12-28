import { motion as Motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const ease = [0.22, 1, 0.36, 1];

export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="relative">
      <Motion.div
        key={`wipe-${pathname}`}
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.55, ease }}
        className="pointer-events-none fixed top-0 left-0 right-0 h-[2px] z-[70] origin-left bg-[var(--color-accent-text)]"
      />
      <Motion.div
        key={pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease }}
      >
        {children}
      </Motion.div>
    </div>
  );
}
