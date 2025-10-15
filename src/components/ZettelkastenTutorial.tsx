import React, { useState } from 'react';
import { X, ArrowRight, Network, Link, Eye } from 'lucide-react';

interface ZettelkastenTutorialProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ZettelkastenTutorial: React.FC<ZettelkastenTutorialProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "What is Zettelkasten?",
      content: (
        <div className="space-y-4">
          <p>Zettelkasten is a method for building a "second brain" by connecting atomic notes.</p>
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Key Principles:</h4>
            <ul className="space-y-1 text-sm">
              <li>• One idea per note (atomic)</li>
              <li>• Unique ID for each note</li>
              <li>• Link related ideas together</li>
              <li>• Build knowledge networks</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "Creating Notes",
      content: (
        <div className="space-y-4">
          <p>Each note gets a unique Zettel ID like <code className="bg-gray-100 px-2 py-1 rounded">[[202501151430]]</code></p>
          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Best Practices:</h4>
            <ul className="space-y-1 text-sm">
              <li>• Write in your own words</li>
              <li>• Keep notes focused (one concept)</li>
              <li>• Use clear, descriptive titles</li>
              <li>• Add relevant tags</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "Connection Types",
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="border-l-4 border-blue-500 pl-3">
              <strong>Related:</strong> General connection between ideas
            </div>
            <div className="border-l-4 border-green-500 pl-3">
              <strong>Builds On:</strong> This note expands the linked note's ideas
            </div>
            <div className="border-l-4 border-red-500 pl-3">
              <strong>Contradicts:</strong> This note opposes the linked note
            </div>
            <div className="border-l-4 border-purple-500 pl-3">
              <strong>Supports:</strong> This note provides evidence for the linked note
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Linking Notes",
      content: (
        <div className="space-y-4">
          <p>Connect your ideas to build knowledge networks:</p>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Link className="w-4 h-4" />
              How to Link:
            </h4>
            <ol className="space-y-2 text-sm">
              <li>1. Open any note</li>
              <li>2. Click "Link Note" button</li>
              <li>3. Search for the note to connect</li>
              <li>4. Choose connection type</li>
              <li>5. Click the note to create link</li>
            </ol>
          </div>
        </div>
      )
    },
    {
      title: "Navigation & Discovery",
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-indigo-50 p-3 rounded-lg">
              <h4 className="font-semibold mb-1 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Click Zettel IDs
              </h4>
              <p className="text-sm">Click any <code>[[202501151430]]</code> to jump to that note</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <h4 className="font-semibold mb-1 flex items-center gap-2">
                <Network className="w-4 h-4" />
                Network Graph
              </h4>
              <p className="text-sm">Visual map of connections - click nodes to navigate</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <h4 className="font-semibold mb-1">Backlinks</h4>
              <p className="text-sm">See which notes link TO your current note</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Start Building!",
      content: (
        <div className="space-y-4 text-center">
          <div className="text-6xl">🧠</div>
          <h3 className="text-xl font-semibold">Ready to Build Your Second Brain?</h3>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
            <p className="mb-3">Start with these steps:</p>
            <ol className="text-left space-y-1 text-sm">
              <li>1. Create your first note</li>
              <li>2. Add a second related note</li>
              <li>3. Link them together</li>
              <li>4. Watch your knowledge network grow!</li>
            </ol>
          </div>
          <p className="text-sm text-gray-600">
            Remember: The magic happens when you connect ideas, not just collect them.
          </p>
        </div>
      )
    }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Zettelkasten Tutorial</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Step {currentStep + 1} of {steps.length}</span>
            <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="mb-6 min-h-[300px]">
          <h3 className="text-lg font-semibold mb-4">{steps[currentStep].title}</h3>
          {steps[currentStep].content}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => setCurrentStep(currentStep + 1)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Start Building!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};