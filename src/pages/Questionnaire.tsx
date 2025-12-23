import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowLeft, ArrowRight, CheckCircle, Stethoscope } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';

interface Question {
  id: string;
  question: string;
  options: { value: string; label: string; score: number }[];
}

const Questionnaire = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, { value: string; score: number }>>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadQuestions();
  }, [language]);

  const loadQuestions = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('question_bank')
      .select('*');

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load questions",
        variant: "destructive"
      });
      return;
    }

    if (data) {
      const shuffled = [...data].sort(() => Math.random() - 0.5).slice(0, 7);
      
      const langSuffix = language === 'english' ? 'en' : language === 'hindi' ? 'hi' : 'kn';
      
      const formattedQuestions: Question[] = shuffled.map(q => ({
        id: q.id,
        question: q[`question_${langSuffix}`],
        options: [
          { value: 'a', label: q[`option_a_${langSuffix}`], score: q.score_a },
          { value: 'b', label: q[`option_b_${langSuffix}`], score: q.score_b },
          { value: 'c', label: q[`option_c_${langSuffix}`], score: q.score_c },
          { value: 'd', label: q[`option_d_${langSuffix}`], score: q.score_d },
        ]
      }));

      setQuestions(formattedQuestions);
    }
    setLoading(false);
  };

  const handleAnswer = (value: string, score: number) => {
    setAnswers(prev => ({
      ...prev,
      [questions[currentIndex].id]: { value, score }
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    const totalScore = Object.values(answers).reduce((sum, ans) => sum + ans.score, 0);
    const maxScore = questions.length * 100;
    const normalizedScore = Math.round((totalScore / maxScore) * 100);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        title: "Error",
        description: "Please log in to continue",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }

    const { data: responseData, error } = await supabase
      .from('questionnaire_responses')
      .insert({
        user_id: user.id,
        responses: answers,
        total_score: normalizedScore
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Failed to save responses",
        variant: "destructive"
      });
      return;
    }

    navigate('/camera', { state: { questionnaireId: responseData.id, questionnaireScore: normalizedScore } });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="text-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full mx-auto mb-4"
          />
          <p className="text-muted-foreground font-medium">{t('loading')}</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const currentAnswer = answers[currentQuestion?.id];

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden pb-20 md:pb-8">
      <FloatingShapes />
      
      <div className="container max-w-3xl mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="rounded-2xl bg-gradient-primary p-3 shadow-medium">
              <Stethoscope className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gradient-primary">
                {t('questionnaire_title')}
              </h1>
              <p className="text-sm text-muted-foreground">{t('questionnaire_subtitle')}</p>
            </div>
          </div>

          {/* Progress Bar */}
          <GlassCard className="p-4 mb-6" hover={false}>
            <div className="flex justify-between text-sm mb-3">
              <span className="text-foreground font-medium">
                {t('question')} {currentIndex + 1} {t('of')} {questions.length}
              </span>
              <span className="text-primary font-semibold">{Math.round(progress)}%</span>
            </div>
            <div className="progress-premium">
              <motion.div 
                className="progress-premium-fill"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
            {/* Progress dots */}
            <div className="flex justify-between mt-3">
              {questions.map((_, idx) => (
                <motion.div
                  key={idx}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    idx <= currentIndex 
                      ? 'bg-primary' 
                      : 'bg-muted'
                  }`}
                  animate={{ scale: idx === currentIndex ? 1.3 : 1 }}
                />
              ))}
            </div>
          </GlassCard>

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <GlassCard className="p-8 mb-8" variant="strong" hover={false}>
                <h2 className="text-xl font-display font-semibold mb-8 text-foreground leading-relaxed">
                  {currentQuestion?.question}
                </h2>
                <RadioGroup
                  value={currentAnswer?.value}
                  onValueChange={(val) => {
                    const option = currentQuestion.options.find(o => o.value === val);
                    if (option) handleAnswer(val, option.score);
                  }}
                  className="space-y-4"
                >
                  {currentQuestion?.options.map((option, idx) => (
                    <motion.div
                      key={option.value}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <label
                        htmlFor={option.value}
                        className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                          currentAnswer?.value === option.value
                            ? 'border-primary bg-primary/5 dark:bg-primary/10 shadow-medium'
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                        }`}
                      >
                        <RadioGroupItem value={option.value} id={option.value} className="sr-only" />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          currentAnswer?.value === option.value
                            ? 'border-primary bg-primary'
                            : 'border-muted-foreground/30'
                        }`}>
                          {currentAnswer?.value === option.value && (
                            <CheckCircle className="w-4 h-4 text-primary-foreground" />
                          )}
                        </div>
                        <span className={`flex-1 font-medium ${
                          currentAnswer?.value === option.value ? 'text-primary' : 'text-foreground'
                        }`}>
                          {option.label}
                        </span>
                      </label>
                    </motion.div>
                  ))}
                </RadioGroup>
              </GlassCard>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentIndex === 0}
              className="gap-2 rounded-xl px-6 py-6 border-2"
            >
              <ArrowLeft className="w-5 h-5" />
              {t('back')}
            </Button>
            <Button
              onClick={handleNext}
              disabled={!currentAnswer}
              className="bg-gradient-primary hover:opacity-90 gap-2 rounded-xl px-8 py-6 shadow-medium hover:shadow-strong transition-all"
            >
              {currentIndex === questions.length - 1 ? t('submit') : t('next')}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Questionnaire;