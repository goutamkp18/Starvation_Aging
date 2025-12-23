import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Download, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const PrivacySecurity = () => {
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleDownloadData = async () => {
    setDownloading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      // Fetch questionnaire responses
      const { data: responses } = await supabase
        .from('questionnaire_responses')
        .select('*')
        .eq('user_id', user.id);

      // Fetch scan results
      const { data: scans } = await supabase
        .from('scan_results')
        .select('*')
        .eq('user_id', user.id);

      const userData = {
        profile,
        questionnaire_responses: responses || [],
        scan_results: scans || [],
        exported_at: new Date().toISOString()
      };

      // Download as JSON
      const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `oralscan-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Your data has been downloaded",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to download data",
        variant: "destructive"
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }

      // Delete user data from tables (cascade should handle this, but being explicit)
      await supabase.from('scan_results').delete().eq('user_id', user.id);
      await supabase.from('questionnaire_responses').delete().eq('user_id', user.id);
      await supabase.from('profiles').delete().eq('id', user.id);

      // Sign out
      await supabase.auth.signOut();

      // Clear localStorage
      localStorage.removeItem('theme');
      localStorage.removeItem('language');
      localStorage.removeItem('settings');

      toast({
        title: "Account Deleted",
        description: "Your account and data have been removed",
      });

      navigate('/auth');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete account",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
    }
  };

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
              Privacy & Security
            </h1>
          </div>

          <div className="space-y-6">
            {/* Privacy Notice */}
            <GlassCard className="p-6" variant="strong">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-success/10 p-3">
                  <ShieldCheck className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Your Privacy Matters</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    We do not store your images. All image data is processed temporarily and anonymously. 
                    Your assessment results are stored securely and can only be accessed by you.
                  </p>
                </div>
              </div>
            </GlassCard>

            {/* Data Management */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3 px-1">Data Management</p>
              <GlassCard className="divide-y divide-border/50" hover={false}>
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-xl bg-primary/10 p-2.5">
                        <Download className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Download My Data</p>
                        <p className="text-xs text-muted-foreground">Export all your data as JSON</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadData}
                      disabled={downloading}
                      className="rounded-xl"
                    >
                      {downloading ? 'Downloading...' : 'Download'}
                    </Button>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-xl bg-destructive/10 p-2.5">
                        <Trash2 className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">Delete My Account</p>
                        <p className="text-xs text-muted-foreground">Permanently remove all data</p>
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="rounded-xl"
                        >
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <div className="flex items-center gap-3 mb-2">
                            <div className="rounded-xl bg-destructive/10 p-2.5">
                              <AlertTriangle className="w-5 h-5 text-destructive" />
                            </div>
                            <AlertDialogTitle>Delete Account</AlertDialogTitle>
                          </div>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your account 
                            and remove all your data including scan history and settings.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteAccount}
                            disabled={deleting}
                            className="rounded-xl bg-destructive hover:bg-destructive/90"
                          >
                            {deleting ? 'Deleting...' : 'Yes, Delete Account'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PrivacySecurity;
