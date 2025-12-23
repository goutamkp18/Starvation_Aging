import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Bell, Lightbulb } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';

const NotificationsSettings = () => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [tipsEnabled, setTipsEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('notifications_enabled, tips_enabled')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      if (data) {
        setNotificationsEnabled(data.notifications_enabled ?? true);
        setTipsEnabled(data.tips_enabled ?? false);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load settings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (field: 'notifications_enabled' | 'tips_enabled', value: boolean) => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({ [field]: value })
        .eq('id', user.id);

      if (error) throw error;

      if (field === 'notifications_enabled') {
        setNotificationsEnabled(value);
      } else {
        setTipsEnabled(value);
      }

      toast({
        title: "Success",
        description: "Setting updated successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update setting",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-24 md:pb-8">
      <FloatingShapes />
      
      <div className="container max-w-2xl mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/settings')}
              className="rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-display font-bold text-gradient-primary">
              Notifications
            </h1>
          </div>

          <div className="space-y-6">
            <GlassCard className="divide-y divide-border/50" hover={false}>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-accent/10 p-2.5">
                      <Bell className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Assessment Reminders</p>
                      <p className="text-xs text-muted-foreground">Get reminded to do regular oral health checks</p>
                    </div>
                  </div>
                  <Switch
                    checked={notificationsEnabled}
                    onCheckedChange={(value) => updateSetting('notifications_enabled', value)}
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-primary/10 p-2.5">
                      <Lightbulb className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Weekly Oral Health Tips</p>
                      <p className="text-xs text-muted-foreground">Receive helpful tips to improve oral health</p>
                    </div>
                  </div>
                  <Switch
                    checked={tipsEnabled}
                    onCheckedChange={(value) => updateSetting('tips_enabled', value)}
                    disabled={saving}
                  />
                </div>
              </div>
            </GlassCard>

            <p className="text-xs text-muted-foreground text-center px-4">
              Notification preferences are saved automatically when you toggle them.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default NotificationsSettings;
