import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, CheckCircle, ArrowLeft, Calendar, Activity, TrendingUp, Shield, FileSearch } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';

const History = () => {
  const [scans, setScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      const { data, error } = await supabase
        .from('scan_results')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setScans(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load history",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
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
      
      <div className="container max-w-4xl mx-auto px-4 py-8 relative z-10">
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
            <div>
              <h1 className="text-2xl font-display font-bold text-gradient-primary">
                {t('history_title')}
              </h1>
              <p className="text-sm text-muted-foreground">
                {scans.length} {scans.length === 1 ? 'scan' : 'scans'} recorded
              </p>
            </div>
          </motion.div>

          {scans.length === 0 ? (
            <motion.div variants={itemVariants}>
              <GlassCard className="p-12 text-center" variant="strong">
                <div className="rounded-full bg-muted p-6 w-fit mx-auto mb-6">
                  <FileSearch className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-display font-semibold mb-2">No Scans Yet</h3>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                  Start your first oral health screening to see your results here.
                </p>
                <Button
                  onClick={() => navigate('/questionnaire')}
                  className="bg-gradient-primary hover:opacity-90 rounded-2xl px-8 py-6 shadow-medium"
                >
                  {t('get_started')}
                </Button>
              </GlassCard>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {scans.map((scan, index) => {
                const isCancer = scan.ai_prediction.toUpperCase().includes('CANCER') && !scan.ai_prediction.toUpperCase().includes('NON');
                const riskLevel = scan.final_risk_score < 40 ? 'low' : scan.final_risk_score < 70 ? 'moderate' : 'high';

                return (
                  <motion.div
                    key={scan.id}
                    variants={itemVariants}
                  >
                    <GlassCard className="p-6 cursor-pointer">
                      <div className="flex items-start gap-5">
                        <div className="flex-shrink-0">
                          <div className={`rounded-2xl p-4 ${isCancer ? 'bg-destructive/10' : 'bg-success/10'}`}>
                            {isCancer ? (
                              <AlertCircle className="w-7 h-7 text-destructive" />
                            ) : (
                              <CheckCircle className="w-7 h-7 text-success" />
                            )}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-3 mb-3">
                            <p className={`font-display font-semibold text-lg ${isCancer ? 'text-destructive' : 'text-success'}`}>
                              {isCancer ? t('cancer') : t('non_cancer')}
                            </p>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                riskLevel === 'low' 
                                  ? 'bg-success/10 text-success' 
                                  : riskLevel === 'moderate' 
                                  ? 'bg-warning/10 text-warning' 
                                  : 'bg-destructive/10 text-destructive'
                              }`}
                            >
                              {t('risk_' + riskLevel)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {new Date(scan.created_at).toLocaleDateString('en-US', { 
                                weekday: 'short',
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <div className="bg-muted/50 rounded-xl p-3 text-center">
                              <Activity className="w-4 h-4 text-primary mx-auto mb-1" />
                              <p className="text-[10px] text-muted-foreground mb-0.5">Image</p>
                              <p className="text-sm font-bold text-primary">{scan.image_confidence}%</p>
                            </div>
                            <div className="bg-muted/50 rounded-xl p-3 text-center">
                              <TrendingUp className="w-4 h-4 text-secondary mx-auto mb-1" />
                              <p className="text-[10px] text-muted-foreground mb-0.5">Lifestyle</p>
                              <p className="text-sm font-bold text-secondary">{scan.questionnaire_score}%</p>
                            </div>
                            <div className="bg-muted/50 rounded-xl p-3 text-center">
                              <Shield className={`w-4 h-4 mx-auto mb-1 ${
                                riskLevel === 'low' ? 'text-success' : riskLevel === 'moderate' ? 'text-warning' : 'text-destructive'
                              }`} />
                              <p className="text-[10px] text-muted-foreground mb-0.5">Risk</p>
                              <p className={`text-sm font-bold ${
                                riskLevel === 'low' ? 'text-success' : riskLevel === 'moderate' ? 'text-warning' : 'text-destructive'
                              }`}>
                                {Math.round(scan.final_risk_score)}%
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default History;