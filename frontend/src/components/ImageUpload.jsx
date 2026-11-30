import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, AlertTriangle, X, Check, Camera, Sparkles, Server } from 'lucide-react';
import ImagePreview from './ImagePreview';
import AnalyzeButton from './AnalyzeButton';
import { generateSampleMedicineImage } from '../data/sampleMedicines';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 Megabytes
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

export default function ImageUpload({
  imageFile,
  previewUrl,
  onImageSelected,
  onImageRemoved,
  onAnalyze,
  isAnalyzing,
  analysisPhase,
  hasResult,
  backendOnline = false,
  uploadError = null
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const fileInputRef = useRef(null);

  // Validate file type & size
  const validateFile = (file) => {
    if (!file) return false;

    // Check size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage(`The selected image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 10 MB.`);
      return false;
    }

    // Check type
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    const isMimeValid = ALLOWED_MIME_TYPES.includes(file.type);
    const isExtValid = ALLOWED_EXTENSIONS.includes(fileExt);

    if (!isMimeValid && !isExtValid) {
      setErrorMessage(`Unsupported file format. Please upload an image in JPG, JPEG, or PNG format.`);
      return false;
    }

    setErrorMessage(null);
    return true;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (validateFile(file)) {
        onImageSelected(file);
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onImageSelected(file);
      }
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  // Helper to load sample medicine package image for instant testing
  const handleLoadSample = (sampleType = 'blister') => {
    setErrorMessage(null);
    const dataUrl = generateSampleMedicineImage(sampleType);
    
    // Create a real File instance from dataUrl for compatibility with live backend upload
    try {
      const arr = dataUrl.split(',');
      const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const filename = sampleType === 'syrup' ? 'amoxil_syrup_sample.png' : 'panadol_extra_blister_sample.png';
      const file = new File([u8arr], filename, { type: mime });
      onImageSelected(file);
    } catch (_) {
      const sampleFile = {
        name: 'panadol_extra_blister_sample.png',
        size: 1420500,
        type: 'image/png',
        isSample: true,
        dataUrl: dataUrl
      };
      onImageSelected(sampleFile, dataUrl);
    }
  };

  const activeError = errorMessage || uploadError;

  return (
    <div id="upload-section" className="w-full max-w-3xl mx-auto">
      {/* Upload Card Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-soft-xl overflow-hidden transition-all duration-300">
        
        {/* Card Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/80 to-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/80 flex items-center justify-center text-teal-700">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                Medicine Packaging Scanner
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Upload or drop a clear photo of your medicine box, blister, or label
              </p>
            </div>
          </div>

          {/* Backend Connection Pill */}
          <div className="flex items-center gap-2">
            {backendOnline ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Scanning
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-2 py-1 rounded-md" title="FastAPI backend not detected at :8000. Running in standalone preview mode.">
                <Server className="w-3 h-3 text-slate-400" />
                Standalone Mode
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Error Alert Banner */}
          {activeError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start justify-between gap-3 text-rose-800 animate-fadeIn">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-900">Upload Validation Error</p>
                  <p className="text-sm font-medium leading-relaxed">{activeError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-rose-600 hover:text-rose-800 p-1 rounded-md hover:bg-rose-100 transition-colors"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            className="hidden"
            onChange={handleFileChange}
          />

          {/* Render Either ImagePreview OR Dropzone */}
          {previewUrl ? (
            <ImagePreview
              imageFile={imageFile}
              previewUrl={previewUrl}
              onReplace={triggerFileInput}
              onRemove={onImageRemoved}
            />
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileInput}
              className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200 ${
                isDragging
                  ? 'border-tealMed-500 bg-teal-50/50 scale-[0.99] ring-4 ring-tealMed-100'
                  : 'border-slate-300/80 hover:border-tealMed-500 bg-slate-50/40 hover:bg-slate-50/80'
              }`}
            >
              <div className="max-w-md mx-auto space-y-4">
                {/* Upload Icon */}
                <div className="w-16 h-16 mx-auto rounded-2xl bg-teal-50 border border-teal-200/80 text-tealMed-600 flex items-center justify-center shadow-soft-sm group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-8 h-8" />
                </div>

                {/* Upload Instructions */}
                <div>
                  <p className="text-base font-semibold text-slate-800">
                    <span className="text-tealMed-700 underline underline-offset-2">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports high-resolution JPG, JPEG, and PNG (up to 10 MB)
                  </p>
                </div>

                {/* Helpful tips */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded-md text-slate-600">
                    <Check className="w-3 h-3 text-emerald-600" /> Blister packs
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded-md text-slate-600">
                    <Check className="w-3 h-3 text-emerald-600" /> Medicine boxes
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded-md text-slate-600">
                    <Check className="w-3 h-3 text-emerald-600" /> Syrup bottles
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Sample Trigger (Great for demo & evaluation) */}
          {/* {!previewUrl && (
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 gap-2.5">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <Sparkles className="w-4 h-4 text-tealMed-600" />
                Don't have a medicine packaging image ready?
              </span>
              <button
                type="button"
                onClick={() => handleLoadSample('blister')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-brand-700 font-semibold hover:bg-slate-100 shadow-soft-sm transition-colors"
              >
                <span>Load Sample: Panadol Extra</span>
              </button>
            </div>
          )} */}

          {/* Analyze Medicine Button */}
          <div className="pt-2">
            <AnalyzeButton
              disabled={!previewUrl}
              isAnalyzing={isAnalyzing}
              analysisPhase={analysisPhase}
              onClick={onAnalyze}
              hasResult={hasResult}
            />
          </div>

        </div>

      </div>
    </div>
  );
}
