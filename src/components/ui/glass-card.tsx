import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, HTMLMotionProps } from "framer-motion";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  variant?: "default" | "strong" | "subtle";
  hover?: boolean;
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = "default", hover = true, children, ...props }, ref) => {
    const variants = {
      default: "bg-card/80 dark:bg-card/60 backdrop-blur-xl border border-border/50 dark:border-border/30",
      strong: "bg-card/90 dark:bg-card/70 backdrop-blur-2xl border border-border/60 dark:border-border/40",
      subtle: "bg-card/50 dark:bg-card/30 backdrop-blur-lg border border-border/30 dark:border-border/20",
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          "rounded-2xl shadow-card transition-all duration-300",
          variants[variant],
          hover && "hover:shadow-strong hover:border-primary/30 dark:hover:border-primary/40",
          className
        )}
        whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";

export { GlassCard };