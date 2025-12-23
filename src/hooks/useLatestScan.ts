import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface LatestScan {
  id: string;
  final_risk_score: number;
  ai_prediction: string;
  created_at: string;
  risk_category: string;
}

export const useLatestScan = () => {
  const [latestScan, setLatestScan] = useState<LatestScan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLatestScan = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('scan_results')
          .select('id, final_risk_score, ai_prediction, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching latest scan:', error);
        }

        if (data) {
          let riskCategory = 'Low';
          if (data.final_risk_score >= 67) riskCategory = 'High';
          else if (data.final_risk_score >= 34) riskCategory = 'Moderate';

          setLatestScan({
            ...data,
            risk_category: riskCategory,
          });
        }
      } catch (error) {
        console.error('Error fetching latest scan:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLatestScan();
  }, []);

  return { latestScan, isLoading };
};
