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
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const processImage = async (file: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
      });

      reader.readAsDataURL(file);
      const imageBase64 = await base64Promise;

      // Call Google Vision OCR via Supabase Edge Function
      const { data, error: ocrError } = await supabase.functions.invoke('google-vision-ocr', {
        body: { imageBase64 }
      });

      if (ocrError) {
        throw new Error(ocrError.message || 'OCR processing failed');
      }

      if (!data.success) {
        throw new Error(data.error || 'OCR processing failed');
      }

      const extractedText = data.text?.trim();
      if (extractedText) {
        onTextExtracted(extractedText);
        onClose();
      } else {
        setError('No text found in image. Try a clearer photo.');
      }
    } catch (err: any) {
      setError('Failed to extract text. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Upload Image for OCR</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isProcessing ? (
          <div className="text-center py-8">
            <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
            <p className="text-gray-600">Processing image...</p>
          </div>
        ) : (
          <div className="text-center py-8">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-6">
              Upload an image from your gallery to extract text
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg"
            >
              <Upload className="w-4 h-4" />
              Upload from Gallery
            </button>
            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    </div>
  );
}