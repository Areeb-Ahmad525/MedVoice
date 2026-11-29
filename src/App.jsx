import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ImageUpload from './components/ImageUpload';
import MedicineResultPreview from './components/MedicineResultPreview';
import HowItWorks from './components/HowItWorks';
import AboutSection from './components/AboutSection';
import Disclaimer from './components/Disclaimer';
import Footer from './components/Footer';

export default function App() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisPhase, setAnalysisPhase] = useState('Packaging Detection');
  const [hasResult, setHasResult] = useState(false);
  const [language, setLanguage] = useState('en');

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageSelected = (file, customUrl = null) => {
    // Revoke previous blob if any
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    if (customUrl) {
      setPreviewUrl(customUrl);
    } else {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }

    // Reset result state when a new image is uploaded
    setHasResult(false);
  };

  const handleImageRemoved = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(null);
    setHasResult(false);
    setIsAnalyzing(false);
  };

  const handleAnalyze = () => {
    if (!previewUrl) return;

    setIsAnalyzing(true);
    setAnalysisPhase('Validating packaging image');

    // Simulate structured frontend demonstration pipeline
    setTimeout(() => {
      setAnalysisPhase('Extracting text & active formula');
    }, 600);

    setTimeout(() => {
      setAnalysisPhase('Structuring medical summary & safety guidelines');
    }, 1300);

    setTimeout(() => {
      setIsAnalyzing(false);
      setHasResult(true);
      // Smoothly scroll to results section
      setTimeout(() => {
        const el = document.getElementById('results-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }, 2000);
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

        {/* Upload & Analysis Demonstration Section */}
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
          />

          {/* Result Layout Preview (revealed after analyze or active) */}
          {hasResult && (
            <div className="pt-4">
              <MedicineResultPreview
                language={language}
                onLanguageChange={setLanguage}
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
