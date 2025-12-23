import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Stethoscope, ClipboardList, Camera, BarChart3, ArrowRight, Shield, Sparkles } from 'lucide-react';
import AnimatedThemeToggle from '@/components/ui/animated-theme-toggle';
import { useLanguage } from '@/contexts/LanguageContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import FloatingShapes from '@/components/ui/floating-shapes';

const Landing = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();

  const features = [
    { icon: ClipboardList, title: t('feature_1'), description: t('feature_1_desc'), step: '01' },
    { icon: Camera, title: t('feature_2'), description: t('feature_2_desc'), step: '02' },
    { icon: BarChart3, title: t('feature_3'), description: t('feature_3_desc'), step: '03' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      <FloatingShapes variant="hero" />
      
      {/* Header */}
      <header className="relative z-10 container mx-auto px-4 py-6">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-between items-center"
        >
          <div className="flex items-center gap-3">
            <motion.div 
              whileHover={{ rotate: 10, scale: 1.05 }}
              className="rounded-2xl bg-gradient-primary p-3 shadow-medium"
            >
              <Stethoscope className="w-7 h-7 text-primary-foreground" />
            </motion.div>
            <div>
              <span className="text-2xl font-display font-bold text-gradient-primary">
                {t('app_name')}
              </span>
              <p className="text-xs text-muted-foreground -mt-1">Advanced Screening</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={language} onValueChange={(val) => setLanguage(val as any)}>
              <SelectTrigger className="w-28 h-9 bg-card/80 backdrop-blur-sm border-border/50 rounded-xl text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="hindi">हिंदी</SelectItem>
                <SelectItem value="kannada">ಕನ್ನಡ</SelectItem>
              </SelectContent>
            </Select>
            <AnimatedThemeToggle />
          </div>
        </motion.div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 container mx-auto px-4 pt-16 pb-24 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto"
        >
          <motion.div variants={itemVariants} className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/20 text-primary text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              AI-Powered Technology
            </span>
          </motion.div>

          <motion.h1 
            variants={itemVariants}
            className="text-5xl md:text-6xl lg:text-7xl font-display font-bold mb-8 leading-tight"
          >
            <span className="text-gradient-primary">{t('tagline')}</span>
          </motion.h1>
          
          <motion.p 
            variants={itemVariants}
            className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed font-light"
          >
            {t('subtitle')}
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate('/auth')}
              className="bg-gradient-primary hover:opacity-90 text-lg px-10 py-7 rounded-2xl shadow-medium hover:shadow-strong transition-all duration-300 font-semibold group animate-glow-pulse"
            >
              {t('get_started')}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/auth')}
              className="text-lg px-10 py-7 rounded-2xl border-2 hover:bg-primary/5 transition-all duration-300"
            >
              <Shield className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-primary font-semibold text-sm uppercase tracking-wider mb-3 block">How It Works</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground">
            {t('features_title')}
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
            >
              <GlassCard className="p-8 h-full relative overflow-hidden group">
                {/* Step number */}
                <span className="absolute top-4 right-4 text-6xl font-display font-bold text-primary/10 dark:text-primary/5 group-hover:text-primary/20 transition-colors">
                  {feature.step}
                </span>
                
                <div className="relative">
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="mb-6 inline-flex"
                  >
                    <div className="rounded-2xl bg-gradient-primary p-4 shadow-medium">
                      <feature.icon className="w-8 h-8 text-primary-foreground" />
                    </div>
                  </motion.div>
                  
                  <h3 className="text-xl font-display font-semibold mb-3 text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative z-10 container mx-auto px-4 py-16 mb-8">
        <GlassCard className="p-8 md:p-12 text-center max-w-4xl mx-auto" variant="strong">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="flex justify-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-success" />
              </div>
            </div>
            <h3 className="text-2xl font-display font-bold mb-3 text-foreground">
              Trusted & Secure
            </h3>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Your health data is encrypted and protected with enterprise-grade security. 
              We prioritize your privacy at every step.
            </p>
          </motion.div>
        </GlassCard>
      </section>

      {/* Footer */}
      <footer className="relative z-10 container mx-auto px-4 py-8 text-center border-t border-border/50">
        <p className="text-sm text-muted-foreground">
          © 2025 OralScan AI. For educational and screening purposes only.
        </p>
      </footer>
    </div>
  );
};

export default Landing;