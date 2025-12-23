import { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, Activity, TrendingUp, History, ArrowRight, Shield, Stethoscope, Download, FileText, Lock } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import RiskGauge from '@/components/ui/risk-gauge';
import FloatingShapes from '@/components/ui/floating-shapes';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [result, setResult] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scanResult = location.state?.scanResult?.result;
    if (!scanResult) {
      navigate('/questionnaire');
      return;
    }
    setResult(scanResult);
  }, [location, navigate]);

  const generatePDF = async () => {
    if (!result) return;
    
    setGenerating(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // Header
      pdf.setFillColor(0, 139, 139);
      pdf.rect(0, 0, pageWidth, 40, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(24);
      pdf.setFont('helvetica', 'bold');
      pdf.text('OralScan AI', 20, 20);
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Oral Cancer Risk Assessment Report', 20, 30);
      
      // Date
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(10);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 70, 25);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      
      // Risk Score Section
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Risk Assessment Score', 20, 55);
      
      // Score circle
      const riskLevel = result.final_risk_score < 34 ? 'Low' : result.final_risk_score < 67 ? 'Moderate' : 'High';
      const riskColor = riskLevel === 'Low' ? [34, 197, 94] : riskLevel === 'Moderate' ? [234, 179, 8] : [239, 68, 68];
      
      pdf.setFillColor(riskColor[0], riskColor[1], riskColor[2]);
      pdf.circle(50, 80, 20, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${Math.round(result.final_risk_score)}%`, 42, 84);
      
      pdf.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
      pdf.setFontSize(14);
      pdf.text(`${riskLevel} Risk`, 80, 78);
      
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(10);
      pdf.text(`AI Prediction: ${result.ai_prediction}`, 80, 86);
      
      // Breakdown Section
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Score Breakdown', 20, 115);
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`• Image Analysis Score: ${result.image_confidence}%`, 25, 125);
      pdf.text(`• Lifestyle Questionnaire Score: ${result.questionnaire_score}%`, 25, 133);
      pdf.text(`• Final Combined Score: ${Math.round(result.final_risk_score)}%`, 25, 141);
      
      pdf.setFontSize(9);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Formula: (60% × Lifestyle Score) + (40% × Image Score)', 25, 150);
      
      // Recommendations Section
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Recommendations', 20, 165);
      
      const recommendations = result.recommendations || getDefaultRecommendations(riskLevel);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      let yPos = 175;
      recommendations.forEach((rec: string, index: number) => {
        if (yPos > 260) {
          pdf.addPage();
          yPos = 20;
        }
        pdf.text(`${index + 1}. ${rec}`, 25, yPos);
        yPos += 8;
      });
      
      // Privacy Notice
      yPos += 10;
      if (yPos > 250) {
        pdf.addPage();
        yPos = 20;
      }
      pdf.setFillColor(240, 240, 240);
      pdf.rect(15, yPos, pageWidth - 30, 25, 'F');
      
      pdf.setFontSize(9);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Privacy Notice:', 20, yPos + 8);
      pdf.text('We do not store your images. All data is processed temporarily and anonymously.', 20, yPos + 16);
      
      // Footer
      pdf.setFontSize(8);
      pdf.text('This report is for educational and screening purposes only. Please consult a healthcare professional for diagnosis.', 20, 285);
      
      // Save PDF
      pdf.save(`OralScan_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: "PDF Generated",
        description: "Your report has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate PDF report.",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const getDefaultRecommendations = (level: string) => {
    if (level === 'Low') {
      return [
        'Continue maintaining good oral hygiene habits',
        'Brush teeth twice daily with fluoride toothpaste',
        'Visit your dentist for regular check-ups every 6 months',
        'Maintain a balanced diet rich in fruits and vegetables'
      ];
    } else if (level === 'Moderate') {
      return [
        'Consider reducing or eliminating tobacco and alcohol use',
        'Schedule a dental examination within the next month',
        'Improve oral hygiene routine - brush and floss daily',
        'Monitor any mouth sores or changes closely'
      ];
    } else {
      return [
        '⚠️ IMPORTANT: Consult a healthcare professional immediately',
        'Schedule an appointment with an oral specialist or ENT doctor',
        'Stop all tobacco and alcohol consumption immediately',
        'Do not ignore persistent sores, patches, or lumps'
      ];
    }
  };

  if (!result) {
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

  const isCancer = result.ai_prediction.toUpperCase().includes('CANCER') && !result.ai_prediction.toUpperCase().includes('NON');
  const riskLevel = result.final_risk_score < 34 ? 'low' : result.final_risk_score < 67 ? 'moderate' : 'high';
  const recommendations = result.recommendations || getDefaultRecommendations(riskLevel === 'low' ? 'Low' : riskLevel === 'moderate' ? 'Moderate' : 'High');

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
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-24 md:pb-8">
      <FloatingShapes />
      
      <div className="container max-w-4xl mx-auto px-4 py-8 relative z-10" ref={resultsRef}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-gradient-primary p-3 shadow-medium">
                <Stethoscope className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-gradient-primary">
                  {t('results_title')}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {new Date(result.created_at).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
            <Button
              onClick={generatePDF}
              disabled={generating}
              variant="outline"
              className="gap-2 rounded-xl"
            >
              <Download className="w-4 h-4" />
              {generating ? 'Generating...' : 'PDF Report'}
            </Button>
          </motion.div>

          {/* AI Prediction Card */}
          <motion.div variants={itemVariants}>
            <GlassCard 
              className={`p-8 ${isCancer ? 'border-destructive/30' : 'border-success/30'}`} 
              variant="strong"
              hover={false}
            >
              <div className="flex items-center gap-6">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  className={`rounded-2xl p-5 ${isCancer ? 'bg-destructive/10' : 'bg-success/10'}`}
                >
                  {isCancer ? (
                    <AlertCircle className="w-10 h-10 text-destructive" />
                  ) : (
                    <CheckCircle className="w-10 h-10 text-success" />
                  )}
                </motion.div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">{t('ai_prediction')}</p>
                  <motion.p 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className={`text-3xl font-display font-bold ${isCancer ? 'text-destructive' : 'text-success'}`}
                  >
                    {isCancer ? t('cancer') : t('non_cancer')}
                  </motion.p>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Scores Grid */}
          <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-4">
            <GlassCard className="p-6 text-center">
              <div className="rounded-xl bg-primary/10 p-3 w-fit mx-auto mb-3">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-2">{t('image_confidence')}</p>
              <motion.p 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="text-3xl font-display font-bold text-primary"
              >
                {result.image_confidence}%
              </motion.p>
            </GlassCard>

            <GlassCard className="p-6 text-center">
              <div className="rounded-xl bg-secondary/10 p-3 w-fit mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-2">{t('questionnaire_score')}</p>
              <motion.p 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
                className="text-3xl font-display font-bold text-secondary"
              >
                {result.questionnaire_score}%
              </motion.p>
            </GlassCard>

            <GlassCard className="p-6 text-center">
              <div className={`rounded-xl p-3 w-fit mx-auto mb-3 ${
                riskLevel === 'low' ? 'bg-success/10' : riskLevel === 'moderate' ? 'bg-warning/10' : 'bg-destructive/10'
              }`}>
                <Shield className={`w-6 h-6 ${
                  riskLevel === 'low' ? 'text-success' : riskLevel === 'moderate' ? 'text-warning' : 'text-destructive'
                }`} />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-2">{t('final_risk')}</p>
              <motion.p 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: "spring" }}
                className={`text-3xl font-display font-bold ${
                  riskLevel === 'low' ? 'text-success' : riskLevel === 'moderate' ? 'text-warning' : 'text-destructive'
                }`}
              >
                {Math.round(result.final_risk_score)}%
              </motion.p>
            </GlassCard>
          </motion.div>

          {/* Risk Gauge */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-8" variant="strong" hover={false}>
              <h3 className="text-lg font-display font-semibold text-center mb-6 text-foreground">
                Risk Assessment
              </h3>
              <RiskGauge value={result.final_risk_score} />
            </GlassCard>
          </motion.div>

          {/* Recommendations */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-6" hover={false}>
              <div className="flex items-center gap-3 mb-4">
                <div className="rounded-xl bg-accent/10 p-2.5">
                  <FileText className="w-5 h-5 text-accent" />
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground">
                  Recommendations
                </h3>
              </div>
              <ul className="space-y-3">
                {recommendations.map((rec: string, index: number) => (
                  <motion.li 
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    className="flex items-start gap-3 text-sm text-muted-foreground"
                  >
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary flex-shrink-0">
                      {index + 1}
                    </span>
                    <span>{rec}</span>
                  </motion.li>
                ))}
              </ul>
            </GlassCard>
          </motion.div>

          {/* Privacy Notice */}
          <motion.div variants={itemVariants}>
            <GlassCard className="p-4" variant="subtle" hover={false}>
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-success" />
                <div>
                  <p className="text-sm font-medium text-foreground">Privacy Notice</p>
                  <p className="text-xs text-muted-foreground">
                    We do not store your images. All data is processed temporarily and anonymously.
                  </p>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          {/* Disclaimer */}
          <motion.div variants={itemVariants}>
            <Alert className="bg-warning/10 border-warning/30 rounded-2xl">
              <AlertCircle className="h-5 w-5 text-warning" />
              <AlertDescription className="text-foreground ml-2">
                {t('disclaimer')}
              </AlertDescription>
            </Alert>
          </motion.div>

          {/* Actions */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            <Button
              onClick={() => navigate('/history')}
              variant="outline"
              size="lg"
              className="gap-2 rounded-2xl px-8 py-6 border-2"
            >
              <History className="w-5 h-5" />
              {t('view_history')}
            </Button>
            <Button
              onClick={() => navigate('/questionnaire')}
              size="lg"
              className="bg-gradient-primary hover:opacity-90 gap-2 rounded-2xl px-8 py-6 shadow-medium"
            >
              {t('new_scan')}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Results;
