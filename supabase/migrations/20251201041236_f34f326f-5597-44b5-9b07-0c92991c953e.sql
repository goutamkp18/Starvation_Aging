-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  preferred_language TEXT DEFAULT 'english' CHECK (preferred_language IN ('english', 'hindi', 'kannada')),
  theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create question bank table
CREATE TABLE public.question_bank (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_en TEXT NOT NULL,
  question_hi TEXT NOT NULL,
  question_kn TEXT NOT NULL,
  option_a_en TEXT NOT NULL,
  option_a_hi TEXT NOT NULL,
  option_a_kn TEXT NOT NULL,
  option_b_en TEXT NOT NULL,
  option_b_hi TEXT NOT NULL,
  option_b_kn TEXT NOT NULL,
  option_c_en TEXT NOT NULL,
  option_c_hi TEXT NOT NULL,
  option_c_kn TEXT NOT NULL,
  option_d_en TEXT NOT NULL,
  option_d_hi TEXT NOT NULL,
  option_d_kn TEXT NOT NULL,
  score_a INTEGER NOT NULL,
  score_b INTEGER NOT NULL,
  score_c INTEGER NOT NULL,
  score_d INTEGER NOT NULL,
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create questionnaire responses table
CREATE TABLE public.questionnaire_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  responses JSONB NOT NULL,
  total_score INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create scan results table
CREATE TABLE public.scan_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  questionnaire_response_id UUID REFERENCES public.questionnaire_responses(id),
  image_url TEXT NOT NULL,
  ai_prediction TEXT NOT NULL,
  image_confidence DECIMAL(5,2) NOT NULL,
  questionnaire_score INTEGER NOT NULL,
  final_risk_score DECIMAL(5,2) NOT NULL,
  roboflow_response JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scan_results ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Question bank policies (public read)
CREATE POLICY "Anyone can view questions"
  ON public.question_bank FOR SELECT
  USING (true);

-- Questionnaire responses policies
CREATE POLICY "Users can view their own responses"
  ON public.questionnaire_responses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own responses"
  ON public.questionnaire_responses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Scan results policies
CREATE POLICY "Users can view their own scan results"
  ON public.scan_results FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own scan results"
  ON public.scan_results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create storage bucket for scan images
INSERT INTO storage.buckets (id, name, public)
VALUES ('scan-images', 'scan-images', false);

-- Storage policies
CREATE POLICY "Users can upload their own scan images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'scan-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own scan images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'scan-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Trigger for updating profiles updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Insert 20 question bank entries
INSERT INTO public.question_bank (question_en, question_hi, question_kn, option_a_en, option_a_hi, option_a_kn, option_b_en, option_b_hi, option_b_kn, option_c_en, option_c_hi, option_c_kn, option_d_en, option_d_hi, option_d_kn, score_a, score_b, score_c, score_d, category) VALUES
('How often do you brush your teeth?', 'आप कितनी बार अपने दांत ब्रश करते हैं?', 'ನೀವು ಎಷ್ಟು ಬಾರಿ ಹಲ್ಲು ಉಜ್ಜುತ್ತೀರಿ?', 'Twice daily', 'दिन में दो बार', 'ದಿನಕ್ಕೆ ಎರಡು ಬಾರಿ', 'Once daily', 'दिन में एक बार', 'ದಿನಕ್ಕೆ ಒಮ್ಮೆ', 'Occasionally', 'कभी-कभार', 'ಸಾಂದರ್ಭಿಕವಾಗಿ', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 0, 20, 50, 100, 'oral_hygiene'),
('Do you use tobacco products?', 'क्या आप तंबाकू उत्पादों का उपयोग करते हैं?', 'ನೀವು ತಂಬಾಕು ಉತ್ಪನ್ನಗಳನ್ನು ಬಳಸುತ್ತೀರಾ?', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 'Rarely (less than once a month)', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes (weekly)', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 30, 60, 100, 'tobacco'),
('How often do you consume alcohol?', 'आप कितनी बार शराब का सेवन करते हैं?', 'ನೀವು ಎಷ್ಟು ಬಾರಿ ಮದ್ಯಪಾನ ಮಾಡುತ್ತೀರಿ?', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 'Occasionally', 'कभी-कभार', 'ಸಾಂದರ್ಭಿಕವಾಗಿ', 'Weekly', 'साप्ताहिक', 'ವಾರಾಂತ್ಯ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 25, 55, 90, 'alcohol'),
('Do you chew betel nut (paan/supari)?', 'क्या आप पान/सुपारी चबाते हैं?', 'ನೀವು ಪಾನ್/ಸುಪಾರಿ ಅಗಿಯುತ್ತೀರಾ?', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 35, 70, 100, 'betel_nut'),
('Have you noticed any white or red patches in your mouth?', 'क्या आपने अपने मुंह में कोई सफेद या लाल धब्बे देखे हैं?', 'ನಿಮ್ಮ ಬಾಯಿಯಲ್ಲಿ ಯಾವುದೇ ಬಿಳಿ ಅಥವಾ ಕೆಂಪು ತೇಪೆಗಳನ್ನು ಗಮನಿಸಿದ್ದೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Not sure', 'पता नहीं', 'ಖಚಿತವಾಗಿಲ್ಲ', 'Yes, recently', 'हाँ, हाल ही में', 'ಹೌದು, ಇತ್ತೀಚೆಗೆ', 'Yes, for a while', 'हाँ, कुछ समय से', 'ಹೌದು, ಸ್ವಲ್ಪ ಸಮಯದಿಂದ', 0, 20, 60, 85, 'symptoms'),
('Do you experience persistent mouth sores?', 'क्या आपको लगातार मुंह के छाले होते हैं?', 'ನೀವು ನಿರಂತರ ಬಾಯಿ ಹುಣ್ಣುಗಳನ್ನು ಅನುಭವಿಸುತ್ತೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Frequently', 'अक्सर', 'ಆಗಾಗ', 0, 25, 60, 90, 'symptoms'),
('How often do you visit a dentist?', 'आप कितनी बार दंत चिकित्सक के पास जाते हैं?', 'ನೀವು ಎಷ್ಟು ಬಾರಿ ದಂತವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡುತ್ತೀರಿ?', 'Every 6 months', 'हर 6 महीने', 'ಪ್ರತಿ 6 ತಿಂಗಳು', 'Once a year', 'साल में एक बार', 'ವರ್ಷಕ್ಕೆ ಒಮ್ಮೆ', 'Only when needed', 'जरूरत पड़ने पर', 'ಅಗತ್ಯವಿದ್ದಾಗ ಮಾತ್ರ', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 0, 15, 45, 80, 'prevention'),
('Do you have difficulty swallowing?', 'क्या आपको निगलने में कठिनाई होती है?', 'ನೀವು ನುಂಗಲು ಕಷ್ಟವಾಗುತ್ತದೆಯೇ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Slightly', 'थोड़ा', 'ಸ್ವಲ್ಪ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Frequently', 'अक्सर', 'ಆಗಾಗ', 0, 30, 65, 95, 'symptoms'),
('Is there a history of oral cancer in your family?', 'क्या आपके परिवार में मुंह के कैंसर का इतिहास है?', 'ನಿಮ್ಮ ಕುಟುಂಬದಲ್ಲಿ ಬಾಯಿಯ ಕ್ಯಾನ್ಸರ್ ಇತಿಹಾಸವಿದೆಯೇ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Not sure', 'पता नहीं', 'ಖಚಿತವಾಗಿಲ್ಲ', 'Distant relatives', 'दूर के रिश्तेदार', 'ದೂರದ ಸಂಬಂಧಿಗಳು', 'Immediate family', 'निकटतम परिवार', 'ನಿಕಟ ಕುಟುಂಬ', 0, 10, 40, 70, 'family_history'),
('Do you consume spicy or hot food frequently?', 'क्या आप अक्सर मसालेदार या गर्म भोजन करते हैं?', 'ನೀವು ಆಗಾಗ ಖಾರ ಅಥವಾ ಬಿಸಿ ಆಹಾರವನ್ನು ಸೇವಿಸುತ್ತೀರಾ?', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Often', 'अक्सर', 'ಆಗಾಗ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 15, 35, 55, 'diet'),
('Do you experience persistent bad breath?', 'क्या आपको लगातार बदबूदार सांस आती है?', 'ನೀವು ನಿರಂತರ ಕೆಟ್ಟ ಉಸಿರನ್ನು ಅನುಭವಿಸುತ್ತೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Often', 'अक्सर', 'ಆಗಾಗ', 'Always', 'हमेशा', 'ಯಾವಾಗಲೂ', 0, 20, 45, 70, 'symptoms'),
('Do you have any loose teeth?', 'क्या आपके कोई ढीले दांत हैं?', 'ನಿಮಗೆ ಯಾವುದೇ ಸಡಿಲವಾದ ಹಲ್ಲುಗಳಿವೆಯೇ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'One or two', 'एक या दो', 'ಒಂದು ಅಥವಾ ಎರಡು', 'A few', 'कुछ', 'ಕೆಲವು', 'Many', 'बहुत सारे', 'ಹೆಚ್ಚು', 0, 30, 60, 85, 'symptoms'),
('Do you smoke cigarettes or bidis?', 'क्या आप सिगरेट या बीड़ी पीते हैं?', 'ನೀವು ಸಿಗರೇಟ್ ಅಥವಾ ಬೀಡಿ ಸೇದುತ್ತೀರಾ?', 'Never', 'कभी नहीं', 'ಎಂದಿಗೂ ಇಲ್ಲ', 'Quit recently', 'हाल ही में छोड़ दिया', 'ಇತ್ತೀಚೆಗೆ ಬಿಟ್ಟಿದ್ದೇನೆ', 'Occasionally', 'कभी-कभार', 'ಸಾಂದರ್ಭಿಕವಾಗಿ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 20, 60, 100, 'tobacco'),
('Do you experience numbness in your mouth?', 'क्या आपको मुंह में सुन्नता महसूस होती है?', 'ನಿಮ್ಮ ಬಾಯಿಯಲ್ಲಿ ಮರಗಟ್ಟುವಿಕೆಯನ್ನು ಅನುಭವಿಸುತ್ತೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Often', 'अक्सर', 'ಆಗಾಗ', 0, 25, 55, 80, 'symptoms'),
('Do you have difficulty moving your tongue?', 'क्या आपको जीभ हिलाने में कठिनाई होती है?', 'ನಿಮ್ಮ ನಾಲಿಗೆಯನ್ನು ಚಲಿಸಲು ಕಷ್ಟವಾಗುತ್ತದೆಯೇ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Slightly', 'थोड़ा', 'ಸ್ವಲ್ಪ', 'Moderately', 'मध्यम', 'ಮಧ್ಯಮ', 'Severely', 'गंभीर', 'ತೀವ್ರವಾಗಿ', 0, 30, 65, 90, 'symptoms'),
('Do you consume processed or pickled foods often?', 'क्या आप अक्सर प्रसंस्कृत या अचार वाले खाद्य पदार्थ खाते हैं?', 'ನೀವು ಆಗಾಗ ಸಂಸ್ಕರಿಸಿದ ಅಥವಾ ಉಪ್ಪಿನಕಾಯಿ ಆಹಾರವನ್ನು ಸೇವಿಸುತ್ತೀರಾ?', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Often', 'अक्सर', 'ಆಗಾಗ', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 0, 20, 40, 60, 'diet'),
('Have you experienced unexplained weight loss recently?', 'क्या आपको हाल ही में अस्पष्ट वजन कम हुआ है?', 'ನೀವು ಇತ್ತೀಚೆಗೆ ವಿವರಿಸಲಾಗದ ತೂಕ ಇಳಿಕೆಯನ್ನು ಅನುಭವಿಸಿದ್ದೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Slight', 'थोड़ा', 'ಸ್ವಲ್ಪ', 'Moderate', 'मध्यम', 'ಮಧ್ಯಮ', 'Significant', 'महत्वपूर्ण', 'ಗಮನಾರ್ಹ', 0, 25, 60, 85, 'symptoms'),
('Do you have persistent ear pain?', 'क्या आपको लगातार कान में दर्द रहता है?', 'ನಿಮಗೆ ನಿರಂತರ ಕಿವಿ ನೋವು ಇದೆಯೇ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Often', 'अक्सर', 'ಆಗಾಗ', 0, 20, 50, 75, 'symptoms'),
('Do you consume adequate fruits and vegetables?', 'क्या आप पर्याप्त फल और सब्जियां खाते हैं?', 'ನೀವು ಸಾಕಷ್ಟು ಹಣ್ಣುಗಳು ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ಸೇವಿಸುತ್ತೀರಾ?', 'Daily', 'रोज़', 'ದೈನಂದಿನ', 'Often', 'अक्सर', 'ಆಗಾಗ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 0, 15, 35, 55, 'diet'),
('Are you exposed to sun frequently without protection?', 'क्या आप सुरक्षा के बिना अक्सर धूप में रहते हैं?', 'ನೀವು ರಕ್ಷಣೆ ಇಲ್ಲದೆ ಆಗಾಗ ಸೂರ್ಯನಿಗೆ ಒಡ್ಡಿಕೊಳ್ಳುತ್ತೀರಾ?', 'No', 'नहीं', 'ಇಲ್ಲ', 'Rarely', 'शायद ही कभी', 'ಅಪರೂಪವಾಗಿ', 'Sometimes', 'कभी-कभी', 'ಕೆಲವೊಮ್ಮೆ', 'Frequently', 'अक्सर', 'ಆಗಾಗ', 0, 15, 35, 60, 'prevention');