import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { 
  ClipboardList, 
  Camera, 
  History, 
  Settings, 
  LogOut, 
  ArrowRight, 
  Sparkles, 
  BarChart3, 
  HelpCircle,
  Activity,
  AlertTriangle,
  CheckCircle,
  Calendar
} from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';
import { useUserRole } from '@/hooks/useUserRole';
import { useLatestScan } from '@/hooks/useLatestScan';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAdmin, isLoading: roleLoading, userId, userName } = useUserRole();
  const { latestScan, isLoading: scanLoading } = useLatestScan();

  useEffect(() => {
    if (!roleLoading && !userId) {
      navigate('/auth');
    }
  }, [roleLoading, userId, navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  if (roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full"
        />
      </div>
    );
  }

  // Menu items - Admin Dashboard only visible to admins
  const menuItems = [
    {
      icon: ClipboardList,
      title: 'Health Assessment',
      description: 'Complete health questionnaire',
      path: '/questionnaire',
      gradient: 'bg-gradient-primary',
      iconBg: 'bg-primary/10',
    },
    {
      icon: History,
      title: 'Scan History',
      description: 'View past assessments',
      path: '/history',
      gradient: 'bg-gradient-secondary',
      iconBg: 'bg-secondary/10',
    },
    {
      icon: Settings,
      title: t('settings'),
      description: 'App preferences',
      path: '/settings',
      gradient: 'bg-gradient-accent',
      iconBg: 'bg-accent/10',
    },
    {
      icon: HelpCircle,
      title: 'How It Works',
      description: 'Learn the process',
      path: '/how-it-works',
      gradient: 'bg-gradient-success',
      iconBg: 'bg-success/10',
    },
    // Admin Dashboard - ONLY visible to admin users
    ...(isAdmin ? [{
      icon: BarChart3,
      title: 'Admin Dashboard',
      description: 'View statistics',
      path: '/admin',
      gradient: 'bg-gradient-danger',
      iconBg: 'bg-destructive/10',
    }] : []),
  ];

  const getRiskColor = (category: string) => {
    switch (category) {
      case 'High': return 'text-destructive';
      case 'Moderate': return 'text-warning';
      default: return 'text-success';
    }
  };

  const getRiskIcon = (category: string) => {
    switch (category) {
      case 'High': return AlertTriangle;
      case 'Moderate': return Activity;
      default: return CheckCircle;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-20 md:pb-8">
      <FloatingShapes />
      
      <div className="container max-w-4xl mx-auto px-4 py-6 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-gradient-primary p-3 shadow-medium">
                  <Activity className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-display font-bold text-gradient-primary">
                  OralScan AI
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>

            <div className="text-left">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-3"
              >
                <Sparkles className="w-4 h-4" />
                Welcome Back
              </motion.div>
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
                <span className="text-foreground">Hello, </span>
                <span className="text-gradient-primary">{userName} 👋</span>
              </h1>
              <p className="text-muted-foreground">AI-Powered Oral Health Screening</p>
            </div>
          </motion.div>

          {/* Latest Scan Result */}
          {latestScan && !scanLoading && (
            <motion.div variants={itemVariants} className="mb-6">
              <GlassCard className="p-5" onClick={() => navigate('/history')}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`rounded-xl p-3 ${
                      latestScan.risk_category === 'High' ? 'bg-destructive/10' :
                      latestScan.risk_category === 'Moderate' ? 'bg-warning/10' : 'bg-success/10'
                    }`}>
                      {(() => {
                        const RiskIcon = getRiskIcon(latestScan.risk_category);
                        return <RiskIcon className={`w-6 h-6 ${getRiskColor(latestScan.risk_category)}`} />;
                      })()}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Latest Assessment</p>
                      <div className="flex items-center gap-2">
                        <span className={`text-lg font-display font-bold ${getRiskColor(latestScan.risk_category)}`}>
                          {latestScan.risk_category} Risk
                        </span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-foreground font-semibold">{latestScan.final_risk_score}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(latestScan.created_at), 'MMM d, yyyy')}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 italic">
                  ⚠️ This result is AI-assisted and not a medical diagnosis.
                </p>
              </GlassCard>
            </motion.div>
          )}

          {/* Quick Action CTA */}
          <motion.div variants={itemVariants} className="mb-8">
            <GlassCard className="p-6" variant="strong">
              <div className="flex items-center gap-5">
                <div className="flex-shrink-0">
                  <div className="rounded-2xl bg-gradient-primary p-4 shadow-glow">
                    <Camera className="w-8 h-8 text-primary-foreground" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-display font-semibold mb-1 text-foreground">
                    Start New Scan
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Begin your AI-powered oral health assessment
                  </p>
                </div>
                <Button
                  size="lg"
                  onClick={() => navigate('/questionnaire')}
                  className="bg-gradient-primary hover:opacity-90 text-base px-6 py-5 rounded-xl shadow-medium hover:shadow-strong transition-all duration-300 font-semibold group animate-glow-pulse flex-shrink-0"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </GlassCard>
          </motion.div>

          {/* Menu Grid */}
          <motion.div variants={itemVariants}>
            <h2 className="text-lg font-display font-semibold mb-4 text-foreground">Quick Access</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {menuItems.map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <GlassCard
                    onClick={() => navigate(item.path)}
                    className="p-4 cursor-pointer group h-full"
                  >
                    <div className="text-center">
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className="mb-3 inline-flex"
                      >
                        <div className={`rounded-xl ${item.gradient} p-3 shadow-medium`}>
                          <item.icon className="w-5 h-5 text-primary-foreground" />
                        </div>
                      </motion.div>
                      <h3 className="text-sm font-display font-semibold mb-1 text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
