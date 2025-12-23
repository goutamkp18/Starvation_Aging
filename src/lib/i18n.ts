import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  english: {
    translation: {
      // Common
      "app_name": "OralScan AI",
      "welcome": "Welcome",
      "continue": "Continue",
      "next": "Next",
      "back": "Back",
      "submit": "Submit",
      "cancel": "Cancel",
      "loading": "Loading...",
      "logout": "Logout",
      "settings": "Settings",
      
      // Auth
      "sign_in": "Sign In",
      "sign_up": "Sign Up",
      "email": "Email",
      "password": "Password",
      "full_name": "Full Name",
      "have_account": "Already have an account?",
      "no_account": "Don't have an account?",
      "auth_error": "Authentication error. Please try again.",
      
      // Landing
      "tagline": "AI-Powered Oral Cancer Screening",
      "subtitle": "Early detection saves lives. Get instant risk assessment using advanced AI technology.",
      "get_started": "Get Started",
      "features_title": "How It Works",
      "feature_1": "Answer Health Questions",
      "feature_1_desc": "Complete a quick lifestyle questionnaire",
      "feature_2": "Capture or Upload Image",
      "feature_2_desc": "Take a photo or upload an existing one",
      "feature_3": "Get Instant Analysis",
      "feature_3_desc": "Receive AI-powered risk assessment",
      
      // Questionnaire
      "questionnaire_title": "Health Assessment",
      "questionnaire_subtitle": "Please answer the following questions honestly",
      "question": "Question",
      "of": "of",
      
      // Camera
      "camera_title": "Capture Image",
      "take_photo": "Take Photo",
      "upload_image": "Upload Image",
      "retake": "Retake",
      "use_photo": "Use This Photo",
      "camera_permission": "Camera permission is required",
      
      // Results
      "results_title": "Your Results",
      "ai_prediction": "AI Prediction",
      "cancer": "Cancer Detected",
      "non_cancer": "No Cancer Detected",
      "image_confidence": "Image Confidence",
      "questionnaire_score": "Lifestyle Score",
      "final_risk": "Combined Risk Score",
      "risk_low": "Low Risk",
      "risk_moderate": "Moderate Risk",
      "risk_high": "High Risk",
      "disclaimer": "This is not a medical diagnosis. Please consult a healthcare professional.",
      "view_history": "View History",
      
      // History
      "history_title": "Scan History",
      "no_history": "No scans yet",
      "scan_date": "Scan Date",
      
      // Settings
      "language": "Language",
      "theme": "Theme",
      "light": "Light",
      "dark": "Dark",
      "profile": "Profile",
    }
  },
  hindi: {
    translation: {
      "app_name": "OralScan AI",
      "welcome": "स्वागत है",
      "continue": "जारी रखें",
      "next": "अगला",
      "back": "पीछे",
      "submit": "जमा करें",
      "cancel": "रद्द करें",
      "loading": "लोड हो रहा है...",
      "logout": "लॉग आउट",
      "settings": "सेटिंग्स",
      
      "sign_in": "साइन इन",
      "sign_up": "साइन अप",
      "email": "ईमेल",
      "password": "पासवर्ड",
      "full_name": "पूरा नाम",
      "have_account": "पहले से खाता है?",
      "no_account": "खाता नहीं है?",
      "auth_error": "प्रमाणीकरण त्रुटि। कृपया पुनः प्रयास करें।",
      
      "tagline": "AI-संचालित मौखिक कैंसर स्क्रीनिंग",
      "subtitle": "जल्दी पता लगाने से जीवन बचता है। उन्नत AI तकनीक का उपयोग करके तत्काल जोखिम मूल्यांकन प्राप्त करें।",
      "get_started": "शुरू करें",
      "features_title": "यह कैसे काम करता है",
      "feature_1": "स्वास्थ्य प्रश्नों के उत्तर दें",
      "feature_1_desc": "एक त्वरित जीवनशैली प्रश्नावली पूरी करें",
      "feature_2": "छवि कैप्चर या अपलोड करें",
      "feature_2_desc": "एक फोटो लें या मौजूदा फोटो अपलोड करें",
      "feature_3": "तत्काल विश्लेषण प्राप्त करें",
      "feature_3_desc": "AI-संचालित जोखिम मूल्यांकन प्राप्त करें",
      
      "questionnaire_title": "स्वास्थ्य मूल्यांकन",
      "questionnaire_subtitle": "कृपया निम्नलिखित प्रश्नों के ईमानदारी से उत्तर दें",
      "question": "प्रश्न",
      "of": "का",
      
      "camera_title": "छवि कैप्चर करें",
      "take_photo": "फोटो लें",
      "upload_image": "छवि अपलोड करें",
      "retake": "फिर से लें",
      "use_photo": "इस फोटो का उपयोग करें",
      "camera_permission": "कैमरा अनुमति आवश्यक है",
      
      "results_title": "आपके परिणाम",
      "ai_prediction": "AI भविष्यवाणी",
      "cancer": "कैंसर का पता चला",
      "non_cancer": "कोई कैंसर नहीं",
      "image_confidence": "छवि विश्वास",
      "questionnaire_score": "जीवनशैली स्कोर",
      "final_risk": "संयुक्त जोखिम स्कोर",
      "risk_low": "कम जोखिम",
      "risk_moderate": "मध्यम जोखिम",
      "risk_high": "उच्च जोखिम",
      "disclaimer": "यह चिकित्सा निदान नहीं है। कृपया स्वास्थ्य पेशेवर से परामर्श करें।",
      "view_history": "इतिहास देखें",
      
      "history_title": "स्कैन इतिहास",
      "no_history": "अभी तक कोई स्कैन नहीं",
      "scan_date": "स्कैन तिथि",
      
      "language": "भाषा",
      "theme": "थीम",
      "light": "लाइट",
      "dark": "डार्क",
      "profile": "प्रोफ़ाइल",
    }
  },
  kannada: {
    translation: {
      "app_name": "OralScan AI",
      "welcome": "ಸ್ವಾಗತ",
      "continue": "ಮುಂದುವರಿಸಿ",
      "next": "ಮುಂದೆ",
      "back": "ಹಿಂದೆ",
      "submit": "ಸಲ್ಲಿಸಿ",
      "cancel": "ರದ್ದುಗೊಳಿಸಿ",
      "loading": "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
      "logout": "ಲಾಗ್ ಔಟ್",
      "settings": "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
      
      "sign_in": "ಸೈನ್ ಇನ್",
      "sign_up": "ಸೈನ್ ಅಪ್",
      "email": "ಇಮೇಲ್",
      "password": "ಪಾಸ್‌ವರ್ಡ್",
      "full_name": "ಪೂರ್ಣ ಹೆಸರು",
      "have_account": "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?",
      "no_account": "ಖಾತೆ ಇಲ್ಲವೇ?",
      "auth_error": "ದೃಢೀಕರಣ ದೋಷ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.",
      
      "tagline": "AI-ಚಾಲಿತ ಮೌಖಿಕ ಕ್ಯಾನ್ಸರ್ ಸ್ಕ್ರೀನಿಂಗ್",
      "subtitle": "ಆರಂಭಿಕ ಪತ್ತೆ ಜೀವಗಳನ್ನು ಉಳಿಸುತ್ತದೆ. ಸುಧಾರಿತ AI ತಂತ್ರಜ್ಞಾನವನ್ನು ಬಳಸಿಕೊಂಡು ತ್ವರಿತ ಅಪಾಯ ಮೌಲ್ಯಮಾಪನವನ್ನು ಪಡೆಯಿರಿ.",
      "get_started": "ಪ್ರಾರಂಭಿಸಿ",
      "features_title": "ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ",
      "feature_1": "ಆರೋಗ್ಯ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ",
      "feature_1_desc": "ತ್ವರಿತ ಜೀವನಶೈಲಿ ಪ್ರಶ್ನಾವಳಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ",
      "feature_2": "ಚಿತ್ರವನ್ನು ಸೆರೆಹಿಡಿಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      "feature_2_desc": "ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಸ್ತಿತ್ವದಲ್ಲಿರುವದನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      "feature_3": "ತ್ವರಿತ ವಿಶ್ಲೇಷಣೆ ಪಡೆಯಿರಿ",
      "feature_3_desc": "AI-ಚಾಲಿತ ಅಪಾಯ ಮೌಲ್ಯಮಾಪನವನ್ನು ಸ್ವೀಕರಿಸಿ",
      
      "questionnaire_title": "ಆರೋಗ್ಯ ಮೌಲ್ಯಮಾಪನ",
      "questionnaire_subtitle": "ದಯವಿಟ್ಟು ಈ ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಪ್ರಾಮಾಣಿಕವಾಗಿ ಉತ್ತರಿಸಿ",
      "question": "ಪ್ರಶ್ನೆ",
      "of": "ರ",
      
      "camera_title": "ಚಿತ್ರವನ್ನು ಸೆರೆಹಿಡಿಯಿರಿ",
      "take_photo": "ಫೋಟೋ ತೆಗೆಯಿರಿ",
      "upload_image": "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
      "retake": "ಮತ್ತೆ ತೆಗೆಯಿರಿ",
      "use_photo": "ಈ ಫೋಟೋವನ್ನು ಬಳಸಿ",
      "camera_permission": "ಕ್ಯಾಮೆರಾ ಅನುಮತಿ ಅಗತ್ಯವಿದೆ",
      
      "results_title": "ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳು",
      "ai_prediction": "AI ಮುನ್ಸೂಚನೆ",
      "cancer": "ಕ್ಯಾನ್ಸರ್ ಪತ್ತೆಯಾಗಿದೆ",
      "non_cancer": "ಕ್ಯಾನ್ಸರ್ ಇಲ್ಲ",
      "image_confidence": "ಚಿತ್ರ ವಿಶ್ವಾಸ",
      "questionnaire_score": "ಜೀವನಶೈಲಿ ಸ್ಕೋರ್",
      "final_risk": "ಸಂಯೋಜಿತ ಅಪಾಯ ಸ್ಕೋರ್",
      "risk_low": "ಕಡಿಮೆ ಅಪಾಯ",
      "risk_moderate": "ಮಧ್ಯಮ ಅಪಾಯ",
      "risk_high": "ಹೆಚ್ಚು ಅಪಾಯ",
      "disclaimer": "ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯವಲ್ಲ. ದಯವಿಟ್ಟು ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
      "view_history": "ಇತಿಹಾಸವನ್ನು ನೋಡಿ",
      
      "history_title": "ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ",
      "no_history": "ಇನ್ನೂ ಯಾವುದೇ ಸ್ಕ್ಯಾನ್‌ಗಳಿಲ್ಲ",
      "scan_date": "ಸ್ಕ್ಯಾನ್ ದಿನಾಂಕ",
      
      "language": "ಭಾಷೆ",
      "theme": "ಥೀಮ್",
      "light": "ಲೈಟ್",
      "dark": "ಡಾರ್ಕ್",
      "profile": "ಪ್ರೊಫೈಲ್",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'english',
    fallbackLng: 'english',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;