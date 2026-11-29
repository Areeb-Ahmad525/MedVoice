import React from 'react';
import { RefreshCw, Trash2, FileCheck, CheckCircle2 } from 'lucide-react';

export default function ImagePreview({ imageFile, previewUrl, onReplace, onRemove }) {
  // Format file size nicely (e.g. "1.2 MB" or "450 KB")
  const formatFileSize = (bytes) => {
    if (!bytes && bytes !== 0) return 'Sample packaging image';
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(2) + ' MB';
  };

  const getFileFormat = (fileName, fileType) => {
    if (fileName && fileName.includes('.')) {
      return fileName.split('.').pop().toUpperCase();
    }
    if (fileType) {
      return fileType.replace('image/', '').toUpperCase();
    }
    return 'IMAGE';
  };

  return (
    <div className="w-full space-y-4 animate-fadeIn">
      {/* Image Display Frame */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-900/5 group shadow-inner">
        <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[380px] w-full flex items-center justify-center bg-slate-950/90 overflow-hidden">
          <img
            src={previewUrl}
            alt="Uploaded medicine packaging"
            className="w-full h-full object-contain p-2 select-none"
          />

          {/* Corner Viewfinder Accents */}
          <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-teal-400 opacity-80" />
          <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-teal-400 opacity-80" />
          <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-teal-400 opacity-80" />
          <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-teal-400 opacity-80" />

          {/* Format Badge */}
          <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md border border-slate-700/80 text-teal-300 text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
            <span>Image Ready for Analysis</span>
          </div>

          {/* Format Tag */}
          <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md border border-slate-700/80 text-slate-300 text-xs font-mono px-2 py-1 rounded-md">
            {getFileFormat(imageFile?.name, imageFile?.type)}
          </div>
        </div>
      </div>

      {/* File Info Bar & Action Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-50 border border-slate-200/90 rounded-xl gap-3">
        {/* File Details */}
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 flex-shrink-0">
            <FileCheck className="w-5 h-5" />
          </div>
          <div className="truncate">
            <p className="text-sm font-semibold text-slate-800 truncate" title={imageFile?.name || 'Selected packaging'}>
              {imageFile?.name || 'Sample Medicine Packaging'}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span>{formatFileSize(imageFile?.size)}</span>
              <span>•</span>
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                Verified Format
              </span>
            </div>
          </div>
        </div>

        {/* Actions: Replace & Remove */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
          <button
            type="button"
            onClick={onReplace}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg shadow-soft-sm transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300"
            title="Choose a different image"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Replace</span>
          </button>

          <button
            type="button"
            onClick={onRemove}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-300"
            title="Remove this image"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
