import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ImageUpload from './components/ImageUpload';
import MedicineResultPreview from './components/MedicineResultPreview';
import HowItWorks from './components/HowItWorks';
import AboutSection from './components/AboutSection';
import Disclaimer from './components/Disclaimer';
import Footer from './components/Footer';
import { checkBackendHealth, analyzeMedicineImage } from './services/api';

export default function App() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisPhase, setAnalysisPhase] = useState('');
  // Real response of POST /api/analyze: { analysis: {readable, confidence, en, ur, ...}, verification: {...} }
  const [result, setResult] = useState(null);
  const [language, setLanguage] = useState('en');
  const [backendOnline, setBackendOnline] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Bumped every time the photo changes or a new analysis starts, so a slow answer
  // for an old photo can never overwrite what the user is looking at now.
  const requestIdRef = useRef(0);

  const hasResult = result !== null;

  // Check FastAPI backend availability on startup
  useEffect(() => {
    async function verifyBackend() {
      const health = await checkBackendHealth();
      setBackendOnline(health.online);
    }
    verifyBackend();
  }, []);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageSelected = (file, customPreviewUrl = null) => {
    requestIdRef.current += 1; // invalidate any analysis still in flight

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    if (customPreviewUrl) {
      setPreviewUrl(customPreviewUrl);
    } else if (file instanceof Blob) {
      setPreviewUrl(URL.createObjectURL(file));
    } else if (file?.dataUrl) {
      setPreviewUrl(file.dataUrl);
    }
    setUploadError(null);
    setResult(null);
    setIsAnalyzing(false);
  };

  const handleImageRemoved = () => {
    requestIdRef.current += 1;

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(null);
    setResult(null);
    setIsAnalyzing(false);
    setUploadError(null);
  };

  const handleAnalyze = async () => {
    if (!imageFile || isAnalyzing) return;

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    setIsAnalyzing(true);
    setUploadError(null);
    setResult(null);
    setAnalysisPhase('Reading the label with AI (can take up to 15 seconds)...');

    try {
      // ONE request: validation + Gemini + English/Urdu + reference-list check
      const response = await analyzeMedicineImage(imageFile);

      if (requestId !== requestIdRef.current) return; // photo changed while waiting

      setResult({ analysis: response.data, verification: response.verification });
      setBackendOnline(true);
      setIsAnalyzing(false);

      setTimeout(() => {
        const el = document.getElementById('results-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      if (err.code === 'NETWORK_ERROR') {
        setBackendOnline(false);
      }
      setUploadError(err.message || 'Something went wrong while analyzing the image.');
      setIsAnalyzing(false);
    }
  };

  const scrollToUpload = () => {
    const el = document.getElementById('upload-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800 font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Navigation */}
      <Navbar
        onScanClick={scrollToUpload}
        onHowItWorksClick={scrollToHowItWorks}
        onAboutClick={scrollToAbout}
      />

      {/* Main Content Area */}
      <main className="flex-1 space-y-12 sm:space-y-16 pb-16">
        {/* Hero Section */}
        <HeroSection
          onScanClick={scrollToUpload}
          onHowItWorksClick={scrollToHowItWorks}
        />

        {/* Upload & Analysis Section */}
        <section className="px-4 sm:px-6 lg:px-8 space-y-8">
          <ImageUpload
            imageFile={imageFile}
            previewUrl={previewUrl}
            onImageSelected={handleImageSelected}
            onImageRemoved={handleImageRemoved}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            analysisPhase={analysisPhase}
            hasResult={hasResult}
            backendOnline={backendOnline}
            uploadError={uploadError}
            onDismissError={() => setUploadError(null)}
          />

          {/* Real result from /api/analyze (English + Urdu arrive together) */}
          {hasResult && (
            <div className="pt-4">
              <MedicineResultPreview
                language={language}
                onLanguageChange={setLanguage}
                analysis={result.analysis}
                verification={result.verification}
              />
            </div>
          )}
        </section>

        {/* Safety Disclaimer */}
        <Disclaimer />

        {/* How It Works Section */}
        <HowItWorks />

        {/* About / Mission Section */}
        <AboutSection />
      </main>

      {/* Footer */}
      <Footer
        onScanClick={scrollToUpload}
        onHowItWorksClick={scrollToHowItWorks}
        onAboutClick={scrollToAbout}
      />
    </div>
  );
}