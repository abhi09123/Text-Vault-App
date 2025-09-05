import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Square } from 'lucide-react';

interface VoiceRecorderProps {
  onTranscription: (text: string) => void;
  onError: (error: string) => void;
  isProUser?: boolean;
  onUpgradeClick?: () => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ 
  onTranscription, 
  onError, 
  isProUser = false,
  onUpgradeClick 
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const recognitionRef = useRef<any>(null);
  const accumulatedTextRef = useRef('');
  const sessionActiveRef = useRef(false);
  const restartCountRef = useRef(0);
  const maxRestartsRef = useRef(50);

  useEffect(() => {
    // Delay initialization for PWA
    const initializeRecognition = () => {
      // Check if we're on mobile
      const checkMobile = () => {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
               (navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /MacIntel/.test(navigator.platform));
      };
      setIsMobile(checkMobile());
      console.log('Is mobile:', checkMobile());

      // Check if speech recognition is supported
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      console.log('SpeechRecognition available:', !!SpeechRecognition);
      setIsSupported(!!SpeechRecognition);

      if (SpeechRecognition) {
        console.log('Setting up speech recognition...');
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'en-US';
      
      // Settings for all devices - need interim results to keep mobile active
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event: any) => {
        if (!sessionActiveRef.current) return;
        
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (finalTranscript.trim()) {
          accumulatedTextRef.current += (accumulatedTextRef.current ? ' ' : '') + finalTranscript.trim();
        }
        
        const currentText = accumulatedTextRef.current + (interimTranscript ? ' ' + interimTranscript : '');
        if (currentText.trim()) {
          onTranscription(currentText.trim());
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        if (!sessionActiveRef.current) return;
        
        console.error('Speech recognition error:', event.error);
        
        if ((event.error === 'aborted' || event.error === 'no-speech') && sessionActiveRef.current) {
          if (restartCountRef.current < maxRestartsRef.current) {
            setTimeout(() => {
              if (sessionActiveRef.current && recognitionRef.current) {
                try {
                  recognitionRef.current.start();
                  restartCountRef.current++;
                } catch (e) {
                  console.error('Restart failed:', e);
                }
              }
            }, 50);
          }
          return;
        }
        
        let errorMessage = 'Speech recognition error';
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone permission.';
            break;
          case 'audio-capture':
            errorMessage = 'No microphone found. Please check your microphone.';
            break;
          case 'network':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
          default:
            errorMessage = `Speech recognition error: ${event.error}`;
        }
        
        onError(errorMessage);
        sessionActiveRef.current = false;
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        if (sessionActiveRef.current && restartCountRef.current < maxRestartsRef.current) {
          setTimeout(() => {
            if (sessionActiveRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
                restartCountRef.current++;
              } catch (e) {
                console.error('Auto-restart failed:', e);
              }
            }
          }, 50);
        }
      };

      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started successfully');
      };
      
      recognitionRef.current.onspeechstart = () => {
        console.log('Speech detected');
      };
      
      recognitionRef.current.onspeechend = () => {
        console.log('Speech ended');
      };
      }
    };

    // Initialize immediately for desktop, with delay for mobile PWA
    if (typeof window !== 'undefined') {
      if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
        // Mobile PWA - delay initialization
        setTimeout(initializeRecognition, 1000);
      } else {
        // Desktop - immediate initialization
        initializeRecognition();
      }
    }

    return () => {
      sessionActiveRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);  // Remove dependencies to prevent re-initialization



  const startRecording = async () => {
    console.log('startRecording called, isProUser:', isProUser);
    
    if (!isProUser) {
      console.log('Not pro user, calling onUpgradeClick');
      onUpgradeClick?.();
      return;
    }
    
    if (!recognitionRef.current) {
      console.log('No recognition ref available');
      onError('Speech recognition not available');
      return;
    }
    
    // Prevent multiple starts
    if (isRecording) {
      console.log('Already recording, returning');
      return;
    }
    
    try {
      accumulatedTextRef.current = '';
      sessionActiveRef.current = true;
      restartCountRef.current = 0;
      setIsRecording(true);
      
      recognitionRef.current.start();
    } catch (error) {
      console.error('Failed to start recording:', error);
      onError('Failed to start recording. Please try again.');
      setIsRecording(false);
      sessionActiveRef.current = false;
    }
  };

  const stopRecording = () => {
    sessionActiveRef.current = false;
    setIsRecording(false);
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (accumulatedTextRef.current.trim()) {
      onTranscription(accumulatedTextRef.current.trim());
    }
  };

  if (!isSupported || isMobile) {
    return (
      <div className="text-sm text-gray-500 p-2 bg-gray-50 rounded">
        {isMobile ? 'Voice recording not available on mobile' : 'Voice recording not supported in this browser'}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={!isProUser && !isRecording}
          className={`p-2 rounded-full transition-colors ${
            isRecording 
              ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
              : isProUser
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-pointer hover:bg-gray-400'
          }`}
          title={isRecording ? 'Stop recording' : isProUser ? 'Start voice recording' : 'Voice recording (Pro feature)'}
        >
          {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
        {!isProUser && (
          <span className="absolute -top-1 -right-1 text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full font-medium">
            Pro
          </span>
        )}
      </div>
      {isRecording && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-red-600 animate-pulse">Recording...</span>
          {isMobile && (
            <span className="text-xs text-gray-500">Speak clearly</span>
          )}
        </div>
      )}
    </div>
  );
};