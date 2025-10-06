import React from 'react'
import { Download, Chrome, Shield, FileText } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function DownloadPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AppHeader />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Download className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Download Text Vault Extension
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Get early access to Text Vault while we await Chrome Web Store approval. 
            Install manually and start capturing text from any website.
          </p>
        </div>

        {/* Download Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium mb-4">
              <Shield className="w-4 h-4" />
              Beta Version - Manual Installation Required
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Text Vault App Extension
            </h2>
            <p className="text-gray-600 mb-6">
              Download the extension package and follow the installation video below.
            </p>
          </div>

          {/* Download Button */}
          <div className="text-center mb-8">
            <a
              href="/Docs/Text vault App.zip"
              download="Text vault App.zip"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg"
            >
              <Download className="w-6 h-6" />
              Download Extension (.zip)
            </a>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Chrome className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Chrome Compatible</h3>
              <p className="text-sm text-gray-600">Works with Chrome 88+ and all Chromium browsers</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Full Features</h3>
              <p className="text-sm text-gray-600">Complete functionality including PDF export and voice capture</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Safe & Secure</h3>
              <p className="text-sm text-gray-600">Open source code, no hidden functionality</p>
            </div>
          </div>
        </div>

        {/* Installation Video */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              How to Install
            </h2>
            <p className="text-gray-600">
              Follow this step-by-step video guide to install the extension manually.
            </p>
          </div>

          <div className="relative max-w-3xl mx-auto">
            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden">
              <video
                className="w-full h-auto"
                controls
                preload="metadata"
              >
                <source src="/install.mp4" type="video/mp4" />
                <div className="p-8 text-center">
                  <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                  <p className="text-gray-700 font-semibold text-lg mb-2">Installation Tutorial</p>
                  <p className="text-sm text-gray-500">Your browser does not support the video tag.</p>
                </div>
              </video>
            </div>
          </div>
        </div>

        {/* Detailed Installation Steps */}
        <div className="mt-12 bg-gray-50 rounded-2xl p-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-8 text-center">
            How to Install the Extension
          </h3>
          
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Step 1 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                1
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Download the Extension</h4>
                <p className="text-gray-600">First, download the ZIP file of the extension to your computer.</p>
              </div>
            </div>
            
            {/* Step 2 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                2
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Extract the ZIP File</h4>
                <p className="text-gray-600 mb-2">Right-click the downloaded ZIP and choose <strong>Extract All</strong> (or use any unzip tool).</p>
                <p className="text-gray-600">This will create a folder with the extension files inside.</p>
              </div>
            </div>
            
            {/* Step 3 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                3
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Open Chrome Extensions Manager</h4>
                <p className="text-gray-600 mb-2">In Chrome, click the three dots (⋮) at the top-right corner.</p>
                <p className="text-gray-600">Go to <strong>Extensions → Manage Extensions</strong>.</p>
              </div>
            </div>
            
            {/* Step 4 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                4
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Enable Developer Mode</h4>
                <p className="text-gray-600">On the top-right corner of the Extensions page, toggle <strong>Developer mode ON</strong>.</p>
              </div>
            </div>
            
            {/* Step 5 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                5
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Load the Extension</h4>
                <p className="text-gray-600 mb-2">Click the <strong>Load unpacked</strong> button.</p>
                <p className="text-gray-600">In the file picker, select the extracted folder (not the ZIP file).</p>
              </div>
            </div>
            
            {/* Step 6 */}
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                6
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Extension Installed 🎉</h4>
                <p className="text-gray-600 mb-2">Once loaded, you'll see your extension appear in the Extensions list.</p>
                <p className="text-gray-600">Pin it to the toolbar for quick access by clicking the puzzle icon 🧩 and selecting <strong>Pin</strong>.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-800 mb-2">Important Notice</h4>
              <p className="text-yellow-700 text-sm">
                This is a beta version for early access. We're currently awaiting Chrome Web Store approval. 
                The extension is safe to use, but requires manual installation. Once approved, you'll be able to 
                install directly from the Chrome Web Store with automatic updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}