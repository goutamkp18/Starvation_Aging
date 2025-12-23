import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope } from 'lucide-react';

const UnicornStudio = () => {
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if UnicornStudio is already initialized
    const checkInit = () => {
      if (window.UnicornStudio?.isInitialized) {
        setTimeout(() => setIsLoading(false), 500);
        return true;
      }
      return false;
    };

    if (checkInit()) return;

    // Initialize UnicornStudio
    if (!window.UnicornStudio) {
      (window as any).UnicornStudio = { isInitialized: false };
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v1.5.2/dist/unicornStudio.umd.js';
    script.onload = () => {
      if (!window.UnicornStudio.isInitialized) {
        window.UnicornStudio.init();
        window.UnicornStudio.isInitialized = true;
        // Fade out loader after initialization
        setTimeout(() => setIsLoading(false), 800);
      }
    };
    
    (document.head || document.body).appendChild(script);

    return () => {
      // Cleanup if needed
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ 
              opacity: 0,
              filter: 'blur(10px)',
            }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 via-gray-950 to-black"
          >
            {/* Animated background glow */}
            <div className="absolute inset-0 overflow-hidden">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
              />
            </div>

            {/* Logo with pulse animation */}
            <motion.div
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="relative z-10 mb-8"
            >
              <div className="rounded-3xl bg-gradient-to-br from-primary via-primary/80 to-accent p-6 shadow-2xl shadow-primary/30">
                <Stethoscope className="w-16 h-16 text-primary-foreground" />
              </div>
            </motion.div>

            {/* App name */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-display font-bold text-white mb-8"
            >
              OralScan AI
            </motion.h1>

            {/* Spinner */}
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full"
              />
            </div>

            {/* Loading text */}
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="mt-6 text-gray-400 text-sm"
            >
              Loading experience...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unicorn Studio Container */}
      <div 
        ref={containerRef}
        data-us-project="hk76vpgpU9sjxHLHuEOF" 
        style={{ width: '100vw', height: '100vh' }}
      />
    </div>
  );
};

// Add type declaration for UnicornStudio
declare global {
  interface Window {
    UnicornStudio: {
      isInitialized: boolean;
      init: () => void;
    };
  }
}

export default UnicornStudio;