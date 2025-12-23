import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, ClipboardList, Camera, Cpu, BarChart3, FileText, Shield, Lightbulb, CheckCircle } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';

const HowItWorks = () => {
  const navigate = useNavigate();

  const steps = [
    {
      icon: ClipboardList,
      title: 'Complete Questionnaire',
      description: 'Answer 7 randomly selected questions about your lifestyle habits, oral hygiene, and medical history.',
      color: 'bg-primary/10 text-primary'
    },
    {
      icon: Camera,
      title: 'Capture Oral Image',
      description: 'Take a clear photo of your oral cavity using your camera or upload an existing image.',
      color: 'bg-secondary/10 text-secondary'
    },
    {
      icon: Cpu,
      title: 'AI Analysis',
      description: 'Our advanced Roboflow-trained AI model analyzes your image for potential oral cancer indicators.',
      color: 'bg-accent/10 text-accent'
    },
    {
      icon: BarChart3,
      title: 'Risk Calculation',
      description: 'Your final risk score is calculated: 30% from lifestyle factors + 70% from image analysis.',
      color: 'bg-warning/10 text-warning'
    },
    {
      icon: FileText,
      title: 'Get Results & Recommendations',
      description: 'Receive your personalized risk assessment with actionable health recommendations.',
      color: 'bg-success/10 text-success'
    }
  ];

  const tips = [
    'Ensure good lighting when taking the photo',
    'Open your mouth wide to capture the entire oral cavity',
    'Keep the camera steady for a clear image',
    'Remove any food particles before capturing',
    'Use the rear camera for better quality'
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-8">
      <FloatingShapes />
      
      <div className="container max-w-4xl mx-auto px-4 py-8 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate(-1)}
              className="rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-display font-bold text-gradient-primary">
                How It Works
              </h1>
              <p className="text-sm text-muted-foreground">
                Understanding the OralScan AI screening process
              </p>
            </div>
          </motion.div>

          {/* Steps */}
          <motion.div variants={itemVariants} className="space-y-6 mb-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <GlassCard className="p-6">
                  <div className="flex items-start gap-5">
                    <div className="flex-shrink-0">
                      <div className="relative">
                        <div className={`rounded-2xl p-4 ${step.color}`}>
                          <step.icon className="w-7 h-7" />
                        </div>
                        <span className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground">
                          {index + 1}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-display font-semibold text-foreground mb-2">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>

          {/* Photo Tips */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-6 mb-8" variant="strong" hover={false}>
              <div className="flex items-center gap-3 mb-6">
                <div className="rounded-xl bg-accent/10 p-2.5">
                  <Lightbulb className="w-5 h-5 text-accent" />
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground">
                  Tips for a Good Oral Photo
                </h3>
              </div>
              <ul className="space-y-3">
                {tips.map((tip, index) => (
                  <motion.li 
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <CheckCircle className="w-4 h-4 text-success flex-shrink-0" />
                    <span>{tip}</span>
                  </motion.li>
                ))}
              </ul>
            </GlassCard>
          </motion.div>

          {/* Privacy Notice */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-4 mb-8" variant="subtle" hover={false}>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">Privacy Guaranteed</p>
                  <p className="text-xs text-muted-foreground">
                    We do not store your images. All data is processed temporarily and anonymously.
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* CTA */}
          <motion.div variants={itemVariants} className="text-center">
            <Button
              onClick={() => navigate('/questionnaire')}
              size="lg"
              className="bg-gradient-primary hover:opacity-90 gap-2 rounded-2xl px-10 py-6 shadow-medium"
            >
              Start Assessment
              <ArrowRight className="w-5 h-5" />
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default HowItWorks;
