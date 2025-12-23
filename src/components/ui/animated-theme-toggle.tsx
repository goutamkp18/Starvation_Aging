import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/contexts/ThemeContext';
import { Sun, Moon, Star } from 'lucide-react';

const AnimatedThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.button
      onClick={toggleTheme}
      className="relative w-20 h-10 rounded-full p-1 transition-colors duration-300"
      style={{
        background: isDark 
          ? 'linear-gradient(135deg, hsl(230 35% 15%), hsl(215 30% 20%))' 
          : 'linear-gradient(135deg, hsl(192 85% 50%), hsl(217 75% 55%))',
        boxShadow: isDark 
          ? '0 4px 20px hsl(230 50% 10% / 0.5), inset 0 1px 1px hsl(0 0% 100% / 0.1)' 
          : '0 4px 20px hsl(192 85% 50% / 0.3), inset 0 1px 1px hsl(0 0% 100% / 0.3)',
      }}
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
    >
      {/* Track background elements */}
      <AnimatePresence mode="wait">
        {isDark && (
          <>
            {/* Stars in dark mode */}
            <motion.div
              key="star1"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: 0.1 }}
              className="absolute top-2 left-3"
            >
              <Star className="w-2 h-2 text-yellow-300 fill-yellow-300" />
            </motion.div>
            <motion.div
              key="star2"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: 0.2 }}
              className="absolute top-4 left-6"
            >
              <Star className="w-1.5 h-1.5 text-yellow-200 fill-yellow-200" />
            </motion.div>
            <motion.div
              key="star3"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: 0.15 }}
              className="absolute bottom-2 left-4"
            >
              <Star className="w-1.5 h-1.5 text-yellow-100 fill-yellow-100" />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Sliding knob */}
      <motion.div
        className="relative w-8 h-8 rounded-full flex items-center justify-center"
        style={{
          background: isDark 
            ? 'linear-gradient(135deg, hsl(45 90% 70%), hsl(45 100% 80%))' 
            : 'linear-gradient(135deg, hsl(0 0% 100%), hsl(0 0% 95%))',
          boxShadow: isDark 
            ? '0 2px 10px hsl(45 100% 50% / 0.4), inset 0 -1px 2px hsl(45 100% 30% / 0.3)' 
            : '0 2px 10px hsl(0 0% 0% / 0.15), inset 0 -1px 2px hsl(0 0% 0% / 0.1)',
        }}
        animate={{
          x: isDark ? 40 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30,
        }}
      >
        <AnimatePresence mode="wait">
          {isDark ? (
            <motion.div
              key="moon"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Moon className="w-4 h-4 text-slate-700" />
            </motion.div>
          ) : (
            <motion.div
              key="sun"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Sun className="w-4 h-4 text-amber-500" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sparkles around knob in light mode */}
        <AnimatePresence>
          {!isDark && (
            <>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-amber-400 rounded-full animate-sparkle"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ delay: 0.1 }}
                className="absolute -bottom-0.5 -left-1 w-1 h-1 bg-amber-300 rounded-full animate-sparkle animation-delay-200"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ delay: 0.2 }}
                className="absolute top-1 -left-2 w-1 h-1 bg-amber-200 rounded-full animate-sparkle animation-delay-400"
              />
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.button>
  );
};

export default AnimatedThemeToggle;