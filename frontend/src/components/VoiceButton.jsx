import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, Square, AlertCircle, Loader2 } from 'lucide-react';
import { buildSpeechText, findBestVoice, isSpeechSynthesisSupported } from '../utils/speech';
import { fetchUrduTTS } from '../services/api';

/**
 * Module 7: Voice / Audio Accessibility Component
 *
 * Provides real-time text-to-speech for displayed medicine information.
 * - English: Uses the browser's native Web Speech API (SpeechSynthesis).
 * - Urdu: Uses the FastAPI Edge TTS endpoint (ur-PK-UzmaNeural) with HTML5 Audio playback.
 *
 * Props:
 *  - language: 'en' | 'ur' (current display language)
 *  - data: localized medicine object (from getLanguageView)
 *  - verification: reference verification object (from response.verification)
 */
export default function VoiceButton({
  language = 'en',
  data = null,
  verification = null,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const [voices, setVoices] = useState([]);

  const utteranceRef = useRef(null);
  const audioRef = useRef(null);
  const audioUrlRef = useRef(null);
  const abortControllerRef = useRef(null);

  const isUrdu = language === 'ur';

  // 1. Populate browser voices for English SpeechSynthesis
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;

    const updateVoices = () => {
      try {
        const available = window.speechSynthesis.getVoices() || [];
        if (Array.isArray(available) && available.length > 0) {
          setVoices(available);
        }
      } catch (_) {}
    };

    updateVoices();

    if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    }

    return () => {
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      } else {
        window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
      }
    };
  }, []);

  // 2. Complete audio cleanup handler
  const stopAllAudio = useCallback(() => {
    // Abort pending fetch
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Stop and release HTML5 Audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = '';
      if (typeof audioRef.current.load === 'function') {
        try {
          audioRef.current.load();
        } catch (_) {}
      }
      audioRef.current = null;
    }

    // Revoke object URL
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    // Cancel Web SpeechSynthesis
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }

    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  // 3. Language switching: immediately stop current speech, reset state, and clear errors
  useEffect(() => {
    stopAllAudio();
    setVoiceNotice(null);
  }, [language, stopAllAudio]);

  // 4. Medicine result change: immediately stop current speech
  useEffect(() => {
    stopAllAudio();
  }, [data, stopAllAudio]);

  // 5. Component unmount: cleanup audio and revoke object URLs
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  // 6. Start or Stop speech toggle
  const handleToggleSpeech = async () => {
    setVoiceNotice(null);

    // If currently playing or generating audio, stop immediately
    if (isPlaying || isLoading) {
      stopAllAudio();
      return;
    }

    // Prepare text to speak from already-processed medicine data
    const textToSpeak = buildSpeechText(data, verification, language);
    if (!textToSpeak) {
      setVoiceNotice(
        isUrdu
          ? 'پڑھنے کے لیے دوا کی معلومات موجود نہیں ہیں۔'
          : 'No medicine details available to read.'
      );
      return;
    }

    // Stop any dangling audio instances before starting
    stopAllAudio();

    if (isUrdu) {
      // URDU VOICE: Use Edge TTS API endpoint
      setIsLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const audioBlob = await fetchUrduTTS(
          textToSpeak,
          'ur-PK-UzmaNeural',
          controller.signal
        );

        // If request was aborted while downloading, exit cleanly
        if (controller.signal.aborted) return;

        const audioUrl = URL.createObjectURL(audioBlob);
        audioUrlRef.current = audioUrl;

        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        audio.onplay = () => {
          setIsPlaying(true);
          setIsLoading(false);
          setVoiceNotice(null);
        };

        audio.onended = () => {
          setIsPlaying(false);
          setIsLoading(false);
          if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
          }
          audioRef.current = null;
        };

        audio.onerror = () => {
          stopAllAudio();
          setVoiceNotice(
            isUrdu
              ? 'اردو آڈیو چلانے میں خرابی پیش آگئی۔ دوبارہ کوشش کرنے کے لیے کلک کریں۔'
              : 'Failed to play audio stream. Click to retry.'
          );
        };

        await audio.play();
      } catch (err) {
        if (err?.code === 'ABORTED') {
          return;
        }
        stopAllAudio();

        let friendlyMessage;
        if (err?.code === 'NETWORK_ERROR') {
          friendlyMessage = isUrdu
            ? 'سرور سے رابطہ نہیں ہو سکا۔ براہ کرم بیک اینڈ سروس چیک کریں۔'
            : 'Cannot reach the MedVoice server. Please ensure the backend is running.';
        } else if (err?.status === 502 || err?.code === 'TTS_FAILED') {
          friendlyMessage = isUrdu
            ? 'اردو آڈیو سروس عارضی طور پر جواب نہیں دے رہی۔ دوبارہ کوشش کرنے کے لیے کلک کریں۔'
            : 'Urdu speech service is temporarily unavailable. Click to retry.';
        } else {
          friendlyMessage = isUrdu
            ? 'اردو آواز تیار کرنے میں خرابی پیش آگئی۔ دوبارہ کوشش کرنے کے لیے کلک کریں۔'
            : 'Could not generate speech audio. Click to retry.';
        }
        setVoiceNotice(friendlyMessage);
      }
    } else {
      // ENGLISH VOICE: Use browser SpeechSynthesis
      if (!isSpeechSynthesisSupported()) {
        setVoiceNotice('Text-to-speech is not supported on this browser.');
        return;
      }

      const currentVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const selectedVoice = findBestVoice(currentVoices, 'en');

      try {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = selectedVoice?.lang || 'en-US';
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utterance.rate = 0.95;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          setIsPlaying(true);
          setVoiceNotice(null);
        };

        utterance.onend = () => {
          setIsPlaying(false);
        };

        utterance.onerror = (event) => {
          if (event.error !== 'canceled' && event.error !== 'interrupted') {
            setVoiceNotice('An error occurred during audio playback.');
          }
          setIsPlaying(false);
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      } catch (_) {
        setIsPlaying(false);
        setVoiceNotice('Could not start audio playback.');
      }
    }
  };

  return (
    <div className="flex flex-col items-start sm:items-end gap-1.5">
      <button
        type="button"
        onClick={handleToggleSpeech}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border shadow-soft-sm focus:outline-none focus:ring-2 ${
          isPlaying
            ? 'bg-rose-50 border-rose-300 text-rose-800 ring-rose-200 hover:bg-rose-100'
            : isLoading
            ? 'bg-amber-50 border-amber-300 text-amber-800 ring-amber-200 hover:bg-amber-100'
            : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 hover:text-slate-900 focus:ring-teal-200'
        }`}
        title={
          isPlaying
            ? (isUrdu ? 'آڈیو روکیں' : 'Stop listening')
            : isLoading
            ? (isUrdu ? 'آواز تیار ہو رہی ہے (روکنے کے لیے کلک کریں)' : 'Generating audio (Click to cancel)')
            : voiceNotice
            ? (isUrdu ? 'دوبارہ کوشش کریں (آڈیو سنیں)' : 'Retry listening')
            : (isUrdu ? 'دوا کی معلومات سنیں' : 'Listen to medicine details')
        }
        aria-label={
          isPlaying
            ? (isUrdu ? 'آڈیو روکیں' : 'Stop listening')
            : isLoading
            ? (isUrdu ? 'آواز تیار ہو رہی ہے' : 'Generating audio')
            : voiceNotice
            ? (isUrdu ? 'دوبارہ کوشش کریں' : 'Retry listening')
            : (isUrdu ? 'دوا کی معلومات سنیں' : 'Listen to medicine details')
        }
      >
        {isPlaying ? (
          <>
            <Square className="w-3.5 h-3.5 text-rose-600 fill-rose-600 flex-shrink-0" />
            <div className="flex items-center gap-0.5 h-3.5 w-3.5 justify-center flex-shrink-0">
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-1" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-2" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-3" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-4" />
            </div>
            <span className={isUrdu ? 'font-urdu' : ''}>
              {isUrdu ? 'آڈیو روکیں' : 'Stop Listening'}
            </span>
          </>
        ) : isLoading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 text-amber-600 animate-spin flex-shrink-0" />
            <span className={isUrdu ? 'font-urdu' : ''}>
              {isUrdu ? 'آواز تیار ہو رہی ہے...' : 'Generating...'}
            </span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 text-tealMed-600 flex-shrink-0" />
            <span className={isUrdu ? 'font-urdu' : ''}>
              {voiceNotice ? (isUrdu ? 'دوبارہ سنیں' : 'Retry') : (isUrdu ? 'آڈیو سنیں' : 'Listen')}
            </span>
          </>
        )}
      </button>

      {/* Inline accessible notice if voice is unavailable or speech error occurs */}
      {voiceNotice && (
        <div
          role="status"
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border shadow-soft-sm animate-fadeIn ${
            isUrdu
              ? 'font-urdu bg-amber-50 text-amber-900 border-amber-200/90 text-right'
              : 'bg-amber-50 text-amber-900 border-amber-200/90'
          }`}
          dir={isUrdu ? 'rtl' : 'ltr'}
        >
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
          <span>{voiceNotice}</span>
        </div>
      )}
    </div>
  );
}
