import React, { createContext, useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type Language = 'english' | 'hindi' | 'kannada';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // Load from localStorage first for instant display
    const cached = localStorage.getItem('language') as Language;
    return cached || 'english';
  });
  const { i18n } = useTranslation();
  const { toast } = useToast();

  useEffect(() => {
    // Apply language immediately from state
    i18n.changeLanguage(language);
  }, [language, i18n]);

  useEffect(() => {
    const loadLanguagePreference = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('preferred_language')
          .eq('id', user.id)
          .maybeSingle();
        
        if (profile?.preferred_language) {
          const lang = profile.preferred_language as Language;
          setLanguageState(lang);
          localStorage.setItem('language', lang);
          i18n.changeLanguage(lang);
        }
      }
    };

    loadLanguagePreference();
  }, [i18n]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
    i18n.changeLanguage(lang);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { error } = await supabase
        .from('profiles')
        .update({ preferred_language: lang })
        .eq('id', user.id);

      if (error) {
        toast({
          title: "Error",
          description: "Failed to save language preference",
          variant: "destructive"
        });
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};