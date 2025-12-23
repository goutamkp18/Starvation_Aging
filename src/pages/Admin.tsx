import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useUserRole } from '@/hooks/useUserRole';
import { 
  ArrowLeft, 
  Users, 
  Activity, 
  AlertTriangle, 
  CheckCircle,
  TrendingUp,
  Trash2,
  Plus,
  Shield,
  BarChart3,
  Loader2,
  ShieldAlert
} from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';
import { format } from 'date-fns';

interface Stats {
  total_assessments: number;
  low_risk: number;
  moderate_risk: number;
  high_risk: number;
  avg_score: number;
}

interface AdminUser {
  id: string;
  email: string;
  added_by: string | null;
  created_at: string;
}

interface RecentAssessment {
  id: string;
  final_risk_score: number;
  ai_prediction: string;
  image_confidence: number;
  questionnaire_score: number;
  created_at: string;
}

const Admin = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentAssessments, setRecentAssessments] = useState<RecentAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminList, setAdminList] = useState<AdminUser[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);
  
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isAdmin, isLoading: roleLoading, userId } = useUserRole();

  useEffect(() => {
    if (!roleLoading) {
      if (!userId) {
        navigate('/auth');
      } else if (!isAdmin) {
        // Access denied - handled in render
        setLoading(false);
      } else {
        loadData();
      }
    }
  }, [roleLoading, isAdmin, userId, navigate]);

  const loadData = async () => {
    try {
      // Load stats using secure RPC function
      const { data: statsData, error: statsError } = await supabase.rpc('get_admin_stats');
      if (statsError) {
        console.error('Stats error:', statsError);
        throw statsError;
      }
      setStats(statsData as unknown as Stats);

      // Load recent assessments using secure RPC function
      const { data: assessmentsData, error: assessmentsError } = await supabase.rpc('get_admin_recent_assessments', {
        limit_count: 10
      });
      if (assessmentsError) {
        console.error('Assessments error:', assessmentsError);
        throw assessmentsError;
      }
      setRecentAssessments((assessmentsData as unknown as RecentAssessment[]) || []);

      // Load admin list (from old admins table for display purposes)
      const { data: admins, error: adminsError } = await supabase
        .from('admins')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (adminsError) {
        console.error('Admins error:', adminsError);
      }
      setAdminList(admins || []);

    } catch (error: any) {
      console.error('Error loading admin data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load admin data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!newAdminEmail.trim()) return;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newAdminEmail)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive"
      });
      return;
    }

    if (adminList.some(admin => admin.email.toLowerCase() === newAdminEmail.toLowerCase())) {
      toast({
        title: "Already Admin",
        description: "This user is already an admin.",
        variant: "destructive"
      });
      return;
    }

    setAddingAdmin(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error: adminError } = await supabase
        .from('admins')
        .insert({ email: newAdminEmail.toLowerCase(), added_by: user?.email });
      
      if (adminError) throw adminError;

      toast({
        title: "Admin Added",
        description: `${newAdminEmail} has been added as an admin.`,
      });

      setNewAdminEmail('');
      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add admin",
        variant: "destructive"
      });
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (email: string, id: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (email === user?.email) {
      toast({
        title: "Cannot Remove",
        description: "You cannot remove yourself as an admin.",
        variant: "destructive"
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('admins')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Admin Removed",
        description: `${email} has been removed from admins.`,
      });

      loadData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to remove admin",
        variant: "destructive"
      });
    }
  };

  const getRiskCategory = (score: number) => {
    if (score >= 67) return { label: 'High', color: 'text-destructive', bg: 'bg-destructive/10' };
    if (score >= 34) return { label: 'Moderate', color: 'text-warning', bg: 'bg-warning/10' };
    return { label: 'Low', color: 'text-success', bg: 'bg-success/10' };
  };

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  // Access Denied Screen - completely hide admin from non-admin users
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-hero relative overflow-hidden flex items-center justify-center">
        <FloatingShapes />
        <div className="container max-w-md mx-auto px-4 relative z-10">
          <GlassCard className="p-8 text-center" variant="strong">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="rounded-full bg-destructive/10 p-6 w-fit mx-auto mb-6">
                <ShieldAlert className="w-16 h-16 text-destructive" />
              </div>
            </motion.div>
            <h1 className="text-2xl font-display font-bold text-foreground mb-3">
              Access Denied
            </h1>
            <p className="text-muted-foreground mb-6">
              You don't have permission to access the admin dashboard.
            </p>
            <Button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-primary hover:opacity-90 rounded-xl px-8"
            >
              Go to Dashboard
            </Button>
          </GlassCard>
        </div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-8">
      <FloatingShapes />
      
      <div className="container max-w-6xl mx-auto px-4 py-6 relative z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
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
                  Admin Dashboard
                </h1>
                <p className="text-sm text-muted-foreground">System Statistics & Management</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Admin Access</span>
            </div>
          </motion.div>

          {/* Stats Cards */}
          {stats && (
            <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2">
                    <BarChart3 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Scans</p>
                    <p className="text-2xl font-display font-bold text-foreground">{stats.total_assessments}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-success/10 p-2">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Low Risk</p>
                    <p className="text-2xl font-display font-bold text-success">{stats.low_risk}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-warning/10 p-2">
                    <Activity className="w-5 h-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Moderate</p>
                    <p className="text-2xl font-display font-bold text-warning">{stats.moderate_risk}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-destructive/10 p-2">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">High Risk</p>
                    <p className="text-2xl font-display font-bold text-destructive">{stats.high_risk}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-secondary/10 p-2">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Score</p>
                    <p className="text-2xl font-display font-bold text-foreground">{stats.avg_score}%</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {/* Admin Management */}
            <motion.div variants={itemVariants} className="md:col-span-1">
              <GlassCard className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-display font-semibold text-foreground">Admin Users</h2>
                </div>

                <div className="flex gap-2 mb-4">
                  <Input
                    type="email"
                    placeholder="Enter email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    size="icon"
                    onClick={handleAddAdmin}
                    disabled={addingAdmin}
                    className="bg-gradient-primary"
                  >
                    {addingAdmin ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {adminList.map((admin) => (
                    <div 
                      key={admin.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-muted/50"
                    >
                      <span className="text-sm text-foreground truncate flex-1">{admin.email}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveAdmin(admin.email, admin.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>

            {/* Recent Assessments */}
            <motion.div variants={itemVariants} className="md:col-span-2">
              <GlassCard className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-display font-semibold text-foreground">Recent Assessments</h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 text-xs font-medium text-muted-foreground">Date</th>
                        <th className="text-left py-2 text-xs font-medium text-muted-foreground">Prediction</th>
                        <th className="text-left py-2 text-xs font-medium text-muted-foreground">Score</th>
                        <th className="text-left py-2 text-xs font-medium text-muted-foreground">Risk</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAssessments.map((assessment) => {
                        const risk = getRiskCategory(assessment.final_risk_score);
                        return (
                          <tr key={assessment.id} className="border-b border-border/50">
                            <td className="py-3 text-sm text-foreground">
                              {format(new Date(assessment.created_at), 'MMM d, yyyy')}
                            </td>
                            <td className="py-3 text-sm text-foreground">{assessment.ai_prediction}</td>
                            <td className="py-3 text-sm font-semibold text-foreground">{assessment.final_risk_score}%</td>
                            <td className="py-3">
                              <span className={`text-xs font-medium px-2 py-1 rounded-full ${risk.bg} ${risk.color}`}>
                                {risk.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {recentAssessments.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-muted-foreground">
                            No assessments yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Admin;
