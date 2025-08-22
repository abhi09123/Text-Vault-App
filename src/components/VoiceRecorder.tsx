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
  const restartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const finalTranscriptRef = useRef('');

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
      
      // Mobile-specific settings for PWA stability
      if (checkMobile()) {
        recognitionRef.current.continuous = false; // Prevent auto-restart issues
        recognitionRef.current.interimResults = false; // Only final results
        recognitionRef.current.maxAlternatives = 1;
      } else {
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
      }

      recognitionRef.current.onresult = (event: any) => {
        console.log('Speech recognition result:', event);
        let finalTranscript = '';
        
        // Only process final results to prevent duplication
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        
        // Only send final transcript and avoid duplicates
        if (finalTranscript.trim()) {
          console.log('Final transcript:', finalTranscript);
          onTranscription(finalTranscript.trim());
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        // Don't auto-restart on mobile to prevent issues
        if (event.error === 'no-speech' && !checkMobile() && isRecording) {
          // Only restart on desktop
          restartRecognition();
          return;
        }
        
        if (event.error === 'aborted') {
          // Don't show error for user-initiated stops
          return;
        }
        
        // More user-friendly error messages
        let errorMessage = 'Speech recognition error';
        switch (event.error) {
          case 'not-allowed':
            errorMessage = 'Microphone access denied. Please allow microphone permission.';
            break;
          case 'no-speech':
            errorMessage = 'No speech detected. Please try speaking again.';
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
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended, isRecording:', isRecording);
        // Don't auto-restart on mobile PWA to prevent 1-second stops
        if (isRecording && !checkMobile()) {
          console.log('Restarting recognition (desktop only)...');
          setTimeout(() => {
            if (isRecording && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (error) {
                console.error('Error restarting:', error);
              }
            }
          }, 100);
        } else {
          console.log('Not restarting - mobile or stopped by user');
          setIsRecording(false);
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
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);  // Remove dependencies to prevent re-initialization

  const restartRecognition = () => {
    // Only allow restart on desktop
    if (!isRecording || !recognitionRef.current || isMobile) return;
    
    // Clear any existing restart timeout
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    
    // Restart after a short delay (desktop only)
    restartTimeoutRef.current = setTimeout(() => {
      if (isRecording && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (error) {
          console.error('Error restarting recognition:', error);
        }
      }
    }, 100);
  };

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
      console.log('Starting speech recognition...');
      finalTranscriptRef.current = '';
      setIsRecording(true);
      
      // Start immediately instead of timeout
      recognitionRef.current.start();
      console.log('Recognition start() called');
    } catch (error) {
      console.error('Failed to start recording:', error);
      onError('Failed to start recording. Please try again.');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    
    // Clear any restart timeout
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  if (!isSupported) {
    return (
      <div className="text-sm text-gray-500 p-2 bg-gray-50 rounded">
        Voice recording not supported in this browser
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
          title={isRecording ? 'Stop recording' : isProUser ? `Start voice recording${isMobile ? ' (tap and hold recommended)' : ''}` : 'Voice recording (Pro feature)'}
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