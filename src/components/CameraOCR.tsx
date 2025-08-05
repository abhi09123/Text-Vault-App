import React, { useState, useRef } from 'react';
import { Camera, X, Upload, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface CameraOCRProps {
  isOpen: boolean;
  onClose: () => void;
  onTextExtracted: (text: string) => void;
}

export function CameraOCR({ isOpen, onClose, onTextExtracted }: CameraOCRProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const compressImage = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions (max 1200px width/height)
        const maxSize = 1200;
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height;
            height = maxSize;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);
        
        // Convert to base64 with compression
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = compressedDataUrl.split(',')[1];
        resolve(base64);
      };
      
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  };

  const processImage = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);
    setError(null);

    try {
      // Compress image before sending
      setProgress(10);
      const imageBase64 = await compressImage(file);

      // Simulate progress for better UX
      setProgress(25);

      // Call Azure OCR via Supabase Edge Function
      const { data, error: ocrError } = await supabase.functions.invoke('azure-ocr', {
        body: { imageBase64 }
      });

      setProgress(75);

      if (ocrError) {
        throw new Error(ocrError.message || 'OCR processing failed');
      }

      if (!data.success) {
        throw new Error(data.error || 'OCR processing failed');
      }

      setProgress(100);

      const extractedText = data.text?.trim();
      console.log('OCR Success - Text length:', extractedText?.length || 0);
      console.log('OCR Success - Text preview:', extractedText?.substring(0, 100) || 'No text');
      
      if (extractedText) {
        console.log('Calling onTextExtracted with text');
        onTextExtracted(extractedText);
        onClose();
      } else {
        console.log('No text extracted from image');
        setError('No text found in image. Try a clearer photo.');
      }
    } catch (err: any) {
      console.error('OCR Error Details:', {
        message: err.message,
        error: err,
        data: err.data || 'No data',
        status: err.status || 'No status'
      });
      setError(err.message || 'Failed to extract text. Please try again.');
    } finally {
      // Clear file input to release memory
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    }
  };

  const handleCameraCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Extract Text from Image</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded"
            disabled={isProcessing}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isProcessing ? (
          <div className="text-center py-8">
            <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Extracting text from image...</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div 
                className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500">{progress}% complete</p>
          </div>
        ) : (
          <>
            <div className="text-center py-8">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-6">
                Take a photo or upload an image to extract text
              </p>
              
              <button
                onClick={handleCameraCapture}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors mb-3"
              >
                <Upload className="w-4 h-4" />
                Choose Image
              </button>
              
              <p className="text-xs text-gray-500">
                Supports JPG, PNG, WebP formats
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </div>
  );
}