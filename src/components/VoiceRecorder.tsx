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
  const accumulatedTextRef = useRef('');
  const lastResultRef = useRef('');
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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
        // Clear silence timeout since we got results
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
        }
        
        let finalTranscript = '';
        let interimTranscript = '';
        
        // Process all results
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        // Add new final text to accumulated text
        if (finalTranscript.trim() && finalTranscript !== lastResultRef.current) {
          lastResultRef.current = finalTranscript;
          accumulatedTextRef.current += (accumulatedTextRef.current ? ' ' : '') + finalTranscript.trim();
        }
        
        // Send current accumulated + interim text
        const currentText = accumulatedTextRef.current + (interimTranscript ? ' ' + interimTranscript : '');
        if (currentText.trim()) {
          onTranscription(currentText.trim());
        }
        
        // Set timeout to restart if no more speech
        if (checkMobile() && isRecording) {
          silenceTimeoutRef.current = setTimeout(() => {
            if (isRecording && recognitionRef.current) {
              console.log('Restarting due to silence timeout');
              try {
                recognitionRef.current.stop();
                setTimeout(() => {
                  if (isRecording && recognitionRef.current) {
                    recognitionRef.current.start();
                  }
                }, 100);
              } catch (error) {
                console.error('Error restarting after silence:', error);
              }
            }
          }, 3000); // Restart after 3 seconds of silence
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        // Restart on no-speech to keep recording active
        if (event.error === 'no-speech' && isRecording) {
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
        // Aggressive restart for mobile
        if (isRecording) {
          console.log('Restarting recognition immediately...');
          setTimeout(() => {
            if (isRecording && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (error) {
                console.error('Error restarting:', error);
                // Try one more time after longer delay
                setTimeout(() => {
                  if (isRecording && recognitionRef.current) {
                    try {
                      recognitionRef.current.start();
                    } catch (e) {
                      console.error('Final restart failed:', e);
                      setIsRecording(false);
                    }
                  }
                }, 500);
              }
            }
          }, 10); // Very short delay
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
    if (!isRecording || !recognitionRef.current) return;
    
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    
    restartTimeoutRef.current = setTimeout(() => {
      if (isRecording && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (error) {
          console.error('Error restarting recognition:', error);
        }
      }
    }, 50);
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
      accumulatedTextRef.current = '';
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
    
    // Clear all timeouts
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    // Send final accumulated text
    if (accumulatedTextRef.current.trim()) {
      onTranscription(accumulatedTextRef.current.trim());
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