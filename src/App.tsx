import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import "./lib/i18n";

// Critical pages - load immediately
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";

// Lazy-loaded pages for performance
const Questionnaire = lazy(() => import("./pages/Questionnaire"));
const Camera = lazy(() => import("./pages/Camera"));
const Results = lazy(() => import("./pages/Results"));
const History = lazy(() => import("./pages/History"));
const Settings = lazy(() => import("./pages/Settings"));
const NotificationsSettings = lazy(() => import("./pages/NotificationsSettings"));
const PrivacySecurity = lazy(() => import("./pages/PrivacySecurity"));
const HelpSupport = lazy(() => import("./pages/HelpSupport"));
const Admin = lazy(() => import("./pages/Admin"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const UnicornStudio = lazy(() => import("./pages/UnicornStudio"));
const GaugeTest = lazy(() => import("./pages/GaugeTest"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
    <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/questionnaire" element={<Questionnaire />} />
                <Route path="/camera" element={<Camera />} />
                <Route path="/results" element={<Results />} />
                <Route path="/history" element={<History />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/notifications" element={<NotificationsSettings />} />
                <Route path="/settings/privacy" element={<PrivacySecurity />} />
                <Route path="/settings/help" element={<HelpSupport />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/how-it-works" element={<HowItWorks />} />
                <Route path="/experience" element={<UnicornStudio />} />
                <Route path="/gauge-test" element={<GaugeTest />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
