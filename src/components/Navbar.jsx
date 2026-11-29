import React, { useState } from 'react';
import { Pill, Volume2, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Navbar({ onScanClick, onHowItWorksClick, onAboutClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (callback) => {
    setMobileMenuOpen(false);
    if (callback) callback();
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-soft-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-brand-700 to-tealMed-600 text-white shadow-md shadow-brand-700/20">
              <Pill className="w-5 h-5 -rotate-45" />
              <Volume2 className="w-3.5 h-3.5 absolute -bottom-0.5 -right-0.5 text-teal-200 bg-brand-800 rounded-full p-0.5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-brand-900 font-sans">
                  Med<span className="text-tealMed-600">Voice</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200/60 rounded-full px-2 py-0.5">
                  v1.0 UI
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 tracking-normal hidden sm:block">
                Medicine Information, Made Accessible
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-slate-900 hover:text-tealMed-600 transition-colors py-1"
            >
              Home
            </button>
            <button
              onClick={onHowItWorksClick}
              className="hover:text-tealMed-600 transition-colors py-1"
            >
              How It Works
            </button>
            <button
              onClick={onAboutClick}
              className="hover:text-tealMed-600 transition-colors py-1"
            >
              About
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200/60">
              <ShieldCheck className="w-3.5 h-3.5 text-tealMed-600" />
              <span>Accessibility Ready</span>
            </div>
            <button
              onClick={onScanClick}
              className="inline-flex items-center gap-2 bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-700 focus:ring-offset-2"
            >
              <span>Scan Medicine</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg animate-fadeIn">
          <p className="text-xs text-slate-500 font-medium px-2 pb-1 border-b border-slate-100">
            Medicine Information, Made Accessible
          </p>
          <div className="flex flex-col space-y-2">
            <button
              onClick={() => handleNavClick(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}
              className="text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-slate-50 hover:text-tealMed-600"
            >
              Home
            </button>
            <button
              onClick={() => handleNavClick(onHowItWorksClick)}
              className="text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-slate-50 hover:text-tealMed-600"
            >
              How It Works
            </button>
            <button
              onClick={() => handleNavClick(onAboutClick)}
              className="text-left px-3 py-2 rounded-md text-sm font-medium text-slate-800 hover:bg-slate-50 hover:text-tealMed-600"
            >
              About
            </button>
          </div>
          <div className="pt-2 border-t border-slate-100">
            <button
              onClick={() => handleNavClick(onScanClick)}
              className="w-full flex items-center justify-center gap-2 bg-brand-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm hover:bg-brand-800"
            >
              <span>Scan Medicine Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
