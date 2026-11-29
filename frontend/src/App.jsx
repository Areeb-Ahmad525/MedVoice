import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ImageUpload from './components/ImageUpload';
import MedicineResultPreview from './components/MedicineResultPreview';
import HowItWorks from './components/HowItWorks';
import AboutSection from './components/AboutSection';
import Disclaimer from './components/Disclaimer';
import Footer from './components/Footer';
import { checkBackendHealth, uploadMedicineImage } from './services/api';

export default function App() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisPhase, setAnalysisPhase] = useState('Packaging Detection');
  const [hasResult, setHasResult] = useState(false);
  const [language, setLanguage] = useState('en');
  const [backendOnline, setBackendOnline] = useState(false);
  const [backendMeta, setBackendMeta] = useState(null);
  const [uploadError, setUploadError] = useState(null);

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

  const handleImageSelected = (file, customUrl = null) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setUploadError(null);
    setBackendMeta(null);

    if (customUrl) {
      setPreviewUrl(customUrl);
    } else {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }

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
    setBackendMeta(null);
    setUploadError(null);
  };

  /**
   * Helper to convert an image URL or SVG data URI to a binary PNG Blob for Pillow inspection
   */
  const convertUrlToBlob = async (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 600;
        canvas.height = img.height || 400;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas conversion failed.'));
        }, 'image/png');
      };
      img.onerror = () => reject(new Error('Failed to load image for conversion.'));
      img.src = url;
    });
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;

    setIsAnalyzing(true);
    setUploadError(null);
    setAnalysisPhase('Validating packaging image...');

    try {
      let fileToUpload = imageFile;

      // If this is a sample SVG image, convert to PNG Blob for Pillow validation
      if (imageFile?.isSample || !(imageFile instanceof File)) {
        try {
          fileToUpload = await convertUrlToBlob(previewUrl);
        } catch (e) {
          fileToUpload = null;
        }
      }

      setAnalysisPhase('Sending to FastAPI backend (POST /api/upload)...');

      if (fileToUpload) {
        try {
          const res = await uploadMedicineImage(fileToUpload, imageFile?.name || 'sample_medicine.png');
          if (res.success && res.data) {
            setBackendMeta(res.data);
            setBackendOnline(true);
            setAnalysisPhase('Pillow validation & dimensions confirmed!');
          }
        } catch (apiErr) {
          if (apiErr.status) {
            // Server returned structured validation failure (e.g. 400 or 413)
            setUploadError(apiErr.message);
            setIsAnalyzing(false);
            return;
          } else {
            // Server is not running / network offline -> fall back to client preview
            setBackendOnline(false);
            setAnalysisPhase('Backend offline — using preview mode...');
          }
        }
      }

      // Finish progression and reveal results
      setTimeout(() => {
        setIsAnalyzing(false);
        setHasResult(true);
        setTimeout(() => {
          const el = document.getElementById('results-section');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
      }, 700);

    } catch (err) {
      setUploadError(err.message || 'Image processing failed.');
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
            backendOnline={backendOnline}
            uploadError={uploadError}
          />

          {/* Result Layout Preview (revealed after analyze or active) */}
          {hasResult && (
            <div className="pt-4">
              <MedicineResultPreview
                language={language}
                onLanguageChange={setLanguage}
                backendMeta={backendMeta}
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
