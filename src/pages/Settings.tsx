import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowLeft, LogOut, User, Globe, ChevronRight, Bell, Shield, HelpCircle } from 'lucide-react';
import AnimatedThemeToggle from '@/components/ui/animated-theme-toggle';
import FloatingShapes from '@/components/ui/floating-shapes';

const Settings = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    // Clear localStorage
    localStorage.removeItem('theme');
    localStorage.removeItem('language');
    localStorage.removeItem('settings');
    navigate('/auth');
  };

  if (loading) {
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-24 md:pb-8">
      <FloatingShapes />
      
      <div className="container max-w-2xl mx-auto px-4 py-8 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/dashboard')}
              className="rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-display font-bold text-gradient-primary">
              {t('settings')}
            </h1>
          </motion.div>

          <div className="space-y-6">
            {/* Profile Card */}
            <motion.div variants={itemVariants}>
              <GlassCard className="p-6" variant="strong">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-gradient-primary p-4 shadow-medium">
                    <User className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-display font-semibold text-foreground">
                      {profile?.full_name || 'User'}
                    </h2>
                    <p className="text-sm text-muted-foreground">{t('profile')}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </GlassCard>
            </motion.div>

            {/* Appearance Section */}
            <motion.div variants={itemVariants}>
              <p className="text-sm font-medium text-muted-foreground mb-3 px-1">Appearance</p>
              <GlassCard className="divide-y divide-border/50" hover={false}>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-xl bg-primary/10 p-2.5">
                        <Globe className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{t('language')}</p>
                        <p className="text-xs text-muted-foreground">Choose your preferred language</p>
                      </div>
                    </div>
                    <Select value={language} onValueChange={(val) => setLanguage(val as any)}>
                      <SelectTrigger className="w-32 rounded-xl bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="hindi">हिंदी</SelectItem>
                        <SelectItem value="kannada">ಕನ್ನಡ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-xl bg-secondary/10 p-2.5">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{t('theme')}</p>
                        <p className="text-xs text-muted-foreground">Choose how the app looks</p>
                      </div>
                    </div>
                    <AnimatedThemeToggle />
                  </div>
                </div>
              </GlassCard>
            </motion.div>

            {/* Preferences Section */}
            <motion.div variants={itemVariants}>
              <p className="text-sm font-medium text-muted-foreground mb-3 px-1">Preferences</p>
              <GlassCard className="divide-y divide-border/50" hover={false}>
                <button 
                  onClick={() => navigate('/settings/notifications')}
                  className="w-full p-5 flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-accent/10 p-2.5">
                      <Bell className="w-5 h-5 text-accent" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-foreground">Notifications</p>
                      <p className="text-xs text-muted-foreground">Manage notification settings</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>

                <button 
                  onClick={() => navigate('/settings/privacy')}
                  className="w-full p-5 flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-success/10 p-2.5">
                      <Shield className="w-5 h-5 text-success" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-foreground">Privacy & Security</p>
                      <p className="text-xs text-muted-foreground">Manage your data and privacy</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>

                <button 
                  onClick={() => navigate('/settings/help')}
                  className="w-full p-5 flex items-center justify-between hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-muted p-2.5">
                      <HelpCircle className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-foreground">Help & Support</p>
                      <p className="text-xs text-muted-foreground">Get help or contact us</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </button>
              </GlassCard>
            </motion.div>

            {/* Logout */}
            <motion.div variants={itemVariants}>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full gap-2 rounded-2xl py-6 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="w-5 h-5" />
                {t('logout')}
              </Button>
            </motion.div>

            {/* Version */}
            <motion.div variants={itemVariants} className="text-center pt-4">
              <p className="text-xs text-muted-foreground">OralScan AI v1.0.0</p>
              <p className="text-xs text-muted-foreground">© 2025 All rights reserved</p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;