import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { useToast } from '@/hooks/use-toast';
import { Camera as CameraIcon, Upload, RotateCcw, Check, Loader2, ArrowLeft, Scan, Shield, Zap, Eye } from 'lucide-react';
import FloatingShapes from '@/components/ui/floating-shapes';

const Camera = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showUploadSection, setShowUploadSection] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();

  const { questionnaireId, questionnaireScore } = location.state || {};

  useEffect(() => {
    if (!questionnaireId || questionnaireScore === undefined) {
      toast({
        title: "Error",
        description: "Please complete the questionnaire first",
        variant: "destructive"
      });
      navigate('/questionnaire');
      return;
    }
    startCamera();
  }, [questionnaireId, questionnaireScore, navigate, toast]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // When stream changes, attach it to video element
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(console.error);
    }
  }, [stream]);

  const startCamera = async () => {
    setShowUploadSection(false);
    setCameraReady(false);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(mediaStream);
    } catch (error) {
      console.error('Camera error:', error);
      toast({
        title: "Camera Access Required",
        description: "Please allow camera access or use the upload option instead",
        variant: "destructive"
      });
      setShowUploadSection(true);
    }
  };

  const handleVideoReady = () => {
    setCameraReady(true);
  };

  const goToUploadSection = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
    setCameraReady(false);
    setShowUploadSection(true);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    setIsCapturing(true);
    
    setTimeout(() => {
      const video = videoRef.current!;
      const canvas = canvasRef.current!;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImage(imageData);
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        setStream(null);
        setCameraReady(false);
      }
      setIsCapturing(false);
    }, 300);
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid File Type",
          description: "Please upload a JPG, JPEG, or PNG image.",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (15MB max)
      if (file.size > 15 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Image size must be less than 15MB.",
          variant: "destructive"
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setCapturedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!capturedImage) return;

    setUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const base64Response = await fetch(capturedImage);
      const blob = await base64Response.blob();
      
      // Validate file size (15MB max)
      if (blob.size > 15 * 1024 * 1024) {
        throw new Error('Image size must be less than 15MB');
      }

      const fileName = `${user.id}/${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('scan-images')
        .upload(fileName, blob);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('scan-images')
        .getPublicUrl(fileName);

      const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-scan', {
        body: {
          imageUrl: urlData.publicUrl,
          questionnaireId,
          questionnaireScore
        }
      });

      // Handle validation errors from backend
      if (analysisData && !analysisData.success) {
        if (analysisData.error === 'INVALID_IMAGE' || analysisData.error === 'LOW_CONFIDENCE') {
          toast({
            title: "Invalid Image Detected",
            description: analysisData.message || "Please upload a clear oral cavity image. The system could not identify the mouth region properly.",
            variant: "destructive"
          });
          setCapturedImage(null);
          startCamera();
          return;
        }
        throw new Error(analysisData.message || 'Analysis failed');
      }

      if (analysisError) throw analysisError;

      navigate('/results', { state: { scanResult: analysisData } });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to process image",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const features = [
    {
      icon: Zap,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning for accurate detection",
      gradient: "bg-gradient-primary"
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your data is encrypted and protected",
      gradient: "bg-gradient-secondary"
    },
    {
      icon: Eye,
      title: "Instant Results",
      description: "Get your screening results in seconds",
      gradient: "bg-gradient-accent"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-hero relative overflow-hidden">
      <FloatingShapes />
      
      {/* Header */}
      <div className="bg-card/80 backdrop-blur-xl border-b border-border/50 sticky top-0 z-20">
        <div className="container max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/questionnaire')}
              className="rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-display font-bold text-gradient-primary">
                {t('camera_title')}
              </h1>
              <p className="text-xs text-muted-foreground">Position your mouth clearly in frame</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto relative z-10">
        <GlassCard className="overflow-hidden rounded-none md:rounded-2xl md:m-4" hover={false}>
          <div className="aspect-[4/3] md:aspect-video bg-muted relative overflow-hidden">
            {/* Shutter flash animation */}
            <AnimatePresence>
              {isCapturing && (
                <motion.div
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 bg-white z-30"
                />
              )}
            </AnimatePresence>

            {showUploadSection && !capturedImage && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-8 p-8 bg-gradient-to-br from-muted to-muted/50"
              >
                <div className="text-center">
                  <div className="rounded-full bg-primary/10 p-6 mb-6 inline-flex">
                    <CameraIcon className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-xl font-display font-semibold mb-2 text-foreground">Capture Your Scan</h3>
                  <p className="text-muted-foreground text-sm max-w-xs">
                    Take a clear photo of your mouth for accurate AI analysis
                  </p>
                </div>

                <div className="flex flex-col gap-4 w-full max-w-xs">
                  <Button
                    size="lg"
                    onClick={startCamera}
                    className="bg-gradient-primary hover:opacity-90 gap-2 rounded-2xl py-6 shadow-medium"
                  >
                    <CameraIcon className="w-5 h-5" />
                    {t('take_photo')}
                  </Button>
                  <div className="relative flex items-center">
                    <div className="flex-1 border-t border-border" />
                    <span className="px-4 text-muted-foreground text-sm">{t('or')}</span>
                    <div className="flex-1 border-t border-border" />
                  </div>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => fileInputRef.current?.click()}
                    className="gap-2 rounded-2xl py-6 border-2"
                  >
                    <Upload className="w-5 h-5" />
                    {t('upload_image')}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </motion.div>
            )}

            {!showUploadSection && !stream && !capturedImage && (
              <div className="absolute inset-0 flex items-center justify-center bg-muted">
                <div className="text-center">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="mx-auto mb-4"
                  >
                    <Loader2 className="w-12 h-12 text-primary" />
                  </motion.div>
                  <p className="text-sm text-muted-foreground">Starting camera...</p>
                </div>
              </div>
            )}

            {stream && (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={handleVideoReady}
                  onCanPlay={handleVideoReady}
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                
                {/* Loading overlay until camera is ready */}
                {!cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center bg-muted">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground">Initializing camera...</p>
                    </div>
                  </div>
                )}
                
                {/* Scan frame overlay */}
                {cameraReady && <div className="scan-frame" />}
                
                {/* Top controls */}
                {cameraReady && (
                  <div className="absolute top-4 left-4 right-4 flex justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goToUploadSection}
                      className="bg-card/90 backdrop-blur-sm gap-2 rounded-xl border-border/50"
                    >
                      <Upload className="w-4 h-4" />
                      <span className="hidden sm:inline">{t('upload_image')}</span>
                    </Button>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-success/90 backdrop-blur-sm border border-success/50">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      <span className="text-xs font-medium text-white">Camera Live</span>
                    </div>
                  </div>
                )}

                {/* Capture button */}
                {cameraReady && (
                  <div className="absolute bottom-8 left-0 right-0 flex justify-center">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      whileHover={{ scale: 1.05 }}
                      onClick={capturePhoto}
                      className="capture-btn"
                    >
                      <CameraIcon className="w-8 h-8 text-white" />
                    </motion.button>
                  </div>
                )}
              </>
            )}

            {capturedImage && (
              <>
                <img
                  src={capturedImage}
                  alt="Captured"
                  className="w-full h-full object-cover"
                />
                
                {/* Bottom controls */}
                <div className="absolute bottom-6 left-4 right-4 flex justify-center gap-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={retake}
                    className="gap-2 bg-card/90 backdrop-blur-sm rounded-2xl px-6 border-border/50"
                  >
                    <RotateCcw className="w-5 h-5" />
                    {t('retake')}
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleSubmit}
                    disabled={uploading}
                    className="bg-gradient-success hover:opacity-90 gap-2 rounded-2xl px-8 shadow-medium"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5" />
                        {t('use_photo')}
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </GlassCard>

        {/* Feature Cards Section - Medical Poster Style */}
        <div className="p-4 md:px-8 pb-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid md:grid-cols-3 gap-4 mb-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <GlassCard className="p-6 h-full text-center">
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="inline-flex mb-4"
                  >
                    <div className={`rounded-2xl ${feature.gradient} p-4 shadow-medium`}>
                      <feature.icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                  </motion.div>
                  <h3 className="font-display font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </GlassCard>
              </motion.div>
            ))}
          </motion.div>

          {/* Tips Card */}
          <GlassCard className="p-5" variant="subtle" hover={false}>
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-warning/10 p-3 flex-shrink-0">
                <Scan className="w-5 h-5 text-warning" />
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-2 text-foreground">Tips for best results:</h4>
                <ul className="text-xs text-muted-foreground space-y-1.5">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Ensure good lighting on your face
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Open your mouth wide and clearly
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Keep the camera steady while capturing
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Camera;
