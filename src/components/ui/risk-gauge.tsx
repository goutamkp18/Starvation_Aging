import { motion, useSpring, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';

interface RiskGaugeProps {
  value: number; // 0-100
  size?: number;
}

const RiskGauge = ({ value, size = 280 }: RiskGaugeProps) => {
  // Spring animation for physics-style velocity easing
  const animatedValue = useMotionValue(0);
  const springValue = useSpring(animatedValue, {
    stiffness: 50,
    damping: 12,
    mass: 1.2
  });

  useEffect(() => {
    // Reset to 0 first, then animate to value
    animatedValue.set(0);
    const timer = setTimeout(() => {
      animatedValue.set(value);
    }, 150);
    return () => clearTimeout(timer);
  }, [value, animatedValue]);

  // Determine risk level for coloring
  const getRiskLevel = (val: number) => {
    if (val < 30) return { label: 'Very Low', color: 'hsl(152, 70%, 42%)' };
    if (val < 50) return { label: 'Low', color: 'hsl(88, 60%, 45%)' };
    if (val < 70) return { label: 'Medium', color: 'hsl(45, 90%, 50%)' };
    if (val < 85) return { label: 'High', color: 'hsl(25, 85%, 55%)' };
    return { label: 'Very High', color: 'hsl(0, 75%, 55%)' };
  };

  const riskInfo = getRiskLevel(value);

  // SVG dimensions
  const centerX = 140;
  const centerY = 150;
  const needleLength = 90;

  // Calculate needle tip position based on animated value
  // 0% = -90deg (left), 50% = 0deg (top), 100% = +90deg (right)
  // In SVG: angle 0 points right, so we need to offset by -90 to start pointing up
  // Then rotate from -180 (left) to 0 (right) for our gauge
  const needleTipX = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180; // -180 at 0%, -90 at 50%, 0 at 100%
    const angleRad = (angleDeg * Math.PI) / 180;
    return centerX + needleLength * Math.cos(angleRad);
  });

  const needleTipY = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    return centerY + needleLength * Math.sin(angleRad);
  });

  // Calculate needle base points (perpendicular to needle direction)
  const needleBase1X = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const perpAngle = angleRad + Math.PI / 2;
    return centerX + 6 * Math.cos(perpAngle);
  });

  const needleBase1Y = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const perpAngle = angleRad + Math.PI / 2;
    return centerY + 6 * Math.sin(perpAngle);
  });

  const needleBase2X = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const perpAngle = angleRad - Math.PI / 2;
    return centerX + 6 * Math.cos(perpAngle);
  });

  const needleBase2Y = useTransform(springValue, (v) => {
    const angleDeg = -180 + (v / 100) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;
    const perpAngle = angleRad - Math.PI / 2;
    return centerY + 6 * Math.sin(perpAngle);
  });

  // Create path for animated needle
  const needlePath = useTransform(
    [needleTipX, needleTipY, needleBase1X, needleBase1Y, needleBase2X, needleBase2Y],
    ([tipX, tipY, b1X, b1Y, b2X, b2Y]) => {
      return `M ${tipX} ${tipY} L ${b1X} ${b1Y} L ${b2X} ${b2Y} Z`;
    }
  );

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size * 0.6} viewBox="0 0 280 168" className="overflow-visible">
        {/* Gradient definitions */}
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(152, 70%, 42%)" />
            <stop offset="25%" stopColor="hsl(88, 60%, 45%)" />
            <stop offset="50%" stopColor="hsl(45, 90%, 50%)" />
            <stop offset="75%" stopColor="hsl(25, 85%, 55%)" />
            <stop offset="100%" stopColor="hsl(0, 75%, 55%)" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
          </filter>
          <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.4"/>
          </filter>
        </defs>

        {/* Background arc */}
        <path
          d="M 30 150 A 110 110 0 0 1 250 150"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* Colored gradient arc */}
        <path
          d="M 30 150 A 110 110 0 0 1 250 150"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="20"
          strokeLinecap="round"
          filter="url(#dropShadow)"
        />

        {/* Risk level markers */}
        {[0, 30, 50, 70, 85, 100].map((mark, i) => {
          const angleDeg = -180 + (mark / 100) * 180;
          const angleRad = (angleDeg * Math.PI) / 180;
          const innerRadius = 85;
          const outerRadius = 125;
          const x1 = centerX + innerRadius * Math.cos(angleRad);
          const y1 = centerY + innerRadius * Math.sin(angleRad);
          const x2 = centerX + outerRadius * Math.cos(angleRad);
          const y2 = centerY + outerRadius * Math.sin(angleRad);
          
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="hsl(var(--background))"
              strokeWidth="3"
              opacity="0.8"
            />
          );
        })}

        {/* Center decoration - base circle */}
        <circle cx={centerX} cy={centerY} r="22" fill="hsl(var(--card))" filter="url(#dropShadow)" />
        <circle cx={centerX} cy={centerY} r="16" fill="hsl(var(--muted))" />

        {/* Animated needle using calculated path */}
        <motion.path
          d={needlePath}
          fill={riskInfo.color}
          filter="url(#needleShadow)"
        />

        {/* Needle tip circle */}
        <motion.circle
          cx={needleTipX}
          cy={needleTipY}
          r="5"
          fill={riskInfo.color}
        />

        {/* Center cap on top of needle */}
        <circle cx={centerX} cy={centerY} r="12" fill={riskInfo.color} filter="url(#glow)" />
        <circle cx={centerX} cy={centerY} r="6" fill="hsl(var(--background))" />

        {/* Value labels */}
        <text x="20" y="165" className="fill-muted-foreground" fontSize="12" fontWeight="600">0</text>
        <text x="252" y="165" className="fill-muted-foreground" fontSize="12" fontWeight="600">100</text>
      </svg>

      {/* Value display */}
      <motion.div 
        className="text-center -mt-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <motion.p 
          className="text-4xl font-display font-bold"
          style={{ color: riskInfo.color }}
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
        >
          {Math.round(value)}%
        </motion.p>
        <p 
          className="text-sm font-medium mt-1 px-4 py-1 rounded-full"
          style={{ 
            backgroundColor: `${riskInfo.color}20`,
            color: riskInfo.color
          }}
        >
          {riskInfo.label} Risk
        </p>
      </motion.div>
    </div>
  );
};

export default RiskGauge;