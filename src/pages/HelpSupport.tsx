import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail, ChevronDown } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is OralScan AI?",
    answer: "OralScan AI is an AI-powered screening tool that helps assess your oral cancer risk based on lifestyle factors and image analysis. It combines a lifestyle questionnaire with advanced image processing to provide a comprehensive risk assessment."
  },
  {
    question: "How are results generated?",
    answer: "Results are generated using a combination of two factors: a lifestyle questionnaire score (60% weight) and an AI image analysis score (40% weight). The lifestyle score is calculated from your answers to questions about habits like smoking, alcohol use, and oral hygiene. The image score comes from our AI model analyzing your oral cavity photo."
  },
  {
    question: "Is this a medical diagnosis?",
    answer: "No, OralScan AI is NOT a medical diagnosis tool. It is a screening and risk assessment tool designed to help identify potential risk factors. Always consult a qualified healthcare professional for proper diagnosis and treatment. Our tool is meant to encourage early awareness and preventive care."
  },
  {
    question: "How do I submit a correct mouth image?",
    answer: "For best results: 1) Use good lighting - natural daylight or bright indoor light. 2) Open your mouth wide to show the inside clearly. 3) Focus on the oral cavity area (tongue, cheeks, gums). 4) Keep the camera steady and close enough for detail. 5) Avoid blurry or dark images. The clearer the image, the more accurate the analysis."
  },
  {
    question: "Is my data safe?",
    answer: "Yes, we prioritize your privacy. Images are processed temporarily and not stored permanently. Your assessment results are encrypted and only accessible by you. You can download or delete your data at any time from the Privacy & Security settings."
  },
  {
    question: "How often should I use OralScan AI?",
    answer: "We recommend doing a self-assessment once a month to track any changes in your oral health. Regular monitoring can help you notice changes early and seek professional advice when needed."
  }
];

const HelpSupport = () => {
  const navigate = useNavigate();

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
              Help & Support
            </h1>
          </div>

          <div className="space-y-6">
            {/* FAQ Section */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3 px-1">Frequently Asked Questions</p>
              <GlassCard className="p-2" hover={false}>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
                      <AccordionTrigger className="px-4 py-4 hover:no-underline hover:bg-muted/30 rounded-xl text-left">
                        <span className="font-medium text-foreground pr-4">{faq.question}</span>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </GlassCard>
            </div>

            {/* Contact Support */}
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-3 px-1">Contact Us</p>
              <GlassCard className="p-5" hover={false}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-primary/10 p-2.5">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Email Support</p>
                      <p className="text-xs text-muted-foreground">Get help via email</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="rounded-xl"
                  >
                    <a href="mailto:goutampoojari031@gmail.com">
                      Contact
                    </a>
                  </Button>
                </div>
              </GlassCard>
            </div>

            {/* App Info */}
            <div className="text-center pt-4">
              <p className="text-xs text-muted-foreground">OralScan AI v1.0.0</p>
              <p className="text-xs text-muted-foreground mt-1">
                For emergencies, please contact your local healthcare provider.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default HelpSupport;
