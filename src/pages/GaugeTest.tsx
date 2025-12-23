import { useState } from 'react';
import RiskGauge from '@/components/ui/risk-gauge';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import FloatingShapes from '@/components/ui/floating-shapes';

const GaugeTest = () => {
  const [value, setValue] = useState(50);

  const testValues = [0, 2, 25, 50, 75, 100];

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      <FloatingShapes />
      
      <div className="relative z-10 container mx-auto px-4 py-12">
        <h1 className="text-3xl font-display font-bold text-center mb-8 text-gradient-primary">
          Risk Gauge Test
        </h1>

        <div className="max-w-md mx-auto space-y-8">
          <GlassCard className="p-8">
            <h2 className="text-xl font-semibold text-center mb-6">Current Value: {value}%</h2>
            <RiskGauge value={value} size={300} />
          </GlassCard>

          <GlassCard className="p-6">
            <h3 className="text-lg font-medium mb-4 text-center">Test Different Values</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {testValues.map((v) => (
                <Button
                  key={v}
                  variant={value === v ? "default" : "outline"}
                  onClick={() => setValue(v)}
                  className="min-w-[60px]"
                >
                  {v}%
                </Button>
              ))}
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-medium mb-2 text-center">
                Custom Value: {value}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default GaugeTest;