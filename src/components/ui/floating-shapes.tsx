import { motion } from 'framer-motion';

interface FloatingShapesProps {
  variant?: 'hero' | 'page';
}

const FloatingShapes = ({ variant = 'page' }: FloatingShapesProps) => {
  if (variant === 'hero') {
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large primary blob */}
        <motion.div
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -40, 20, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-primary/20 dark:bg-primary/10 rounded-full blur-3xl"
        />
        
        {/* Secondary blob */}
        <motion.div
          animate={{
            x: [0, -40, 30, 0],
            y: [0, 30, -20, 0],
            scale: [1, 0.9, 1.1, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/20 dark:bg-secondary/10 rounded-full blur-3xl"
        />
        
        {/* Accent blob */}
        <motion.div
          animate={{
            x: [0, 50, -30, 0],
            y: [0, -30, 40, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-1/3 left-1/4 w-64 h-64 bg-accent/10 dark:bg-accent/5 rounded-full blur-3xl"
        />

        {/* Small decorative circles */}
        <motion.div
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-1/4 w-4 h-4 bg-primary/40 rounded-full"
        />
        <motion.div
          animate={{ y: [0, 15, 0], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-40 left-1/3 w-3 h-3 bg-secondary/40 rounded-full"
        />
        <motion.div
          animate={{ y: [0, -10, 0], opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute top-1/2 right-20 w-2 h-2 bg-accent/50 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        animate={{
          x: [0, 20, -10, 0],
          y: [0, -20, 10, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 dark:bg-primary/5 rounded-full blur-3xl"
      />
      <motion.div
        animate={{
          x: [0, -20, 15, 0],
          y: [0, 15, -10, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-20 -left-20 w-56 h-56 bg-secondary/10 dark:bg-secondary/5 rounded-full blur-3xl"
      />
    </div>
  );
};

export default FloatingShapes;