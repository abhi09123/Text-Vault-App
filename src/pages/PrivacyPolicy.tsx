import React from 'react'
import { Shield, Mail, Database, Eye } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AppHeader maxWidthClass="max-w-4xl" />

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-indigo-600" />
                <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
              </div>
              <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
            </div>

            <div className="prose prose-neutral max-w-none">
              {/* Overview */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Eye className="w-6 h-6 text-indigo-600" />
                  Overview
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Text Vault App ("we," "our," or "us") is committed to protecting your privacy...
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <p className="text-gray-800 text-sm">
                    <strong>How the Extension Works:</strong> This extension allows users to save manually selected text...
                  </p>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  By using Text Vault App, you agree to the collection and use of information...
                </p>
              </section>

              {/* Information We Collect */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Database className="w-6 h-6 text-indigo-600" />
                  Information We Collect
                </h2>

                {/* Personal Information */}
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Personal Information</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Email Address:</strong> Used for account creation...</li>
                  <li><strong>User ID:</strong> Automatically generated...</li>
                  <li><strong>Plan Information:</strong> Your subscription plan...</li>
                  <li><strong>Usage Statistics:</strong> Message count...</li>
                </ul>

                {/* Content Data */}
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Content Data</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Captured Text:</strong> Text content you choose...</li>
                  <li><strong>Source URLs:</strong> Website addresses...</li>
                  <li><strong>Titles:</strong> Page titles or custom...</li>
                  <li><strong>Tags:</strong> Organizational tags...</li>
                  <li><strong>Folders:</strong> Folder names...</li>
                  <li><strong>Timestamps:</strong> When captures were...</li>
                </ul>

                {/* Technical Information */}
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Technical Information</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li><strong>Browser Information:</strong> Chrome extension version...</li>
                  <li><strong>Usage Patterns:</strong> How you interact...</li>
                </ul>
              </section>

              {/* Other Sections */}
              {/* Use the same structure as above for all remaining sections: 
                How We Use Your Information, Data Usage Restrictions, 
                Data Flow Transparency, Data Storage and Security, 
                Data Sharing and Disclosure, Your Rights and Choices, 
                Data Retention, Children's Privacy, Changes to This Policy, Contact Us 
              */}
              
              {/* Example for Contact Us */}
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="w-6 h-6 text-indigo-600" />
                  Contact Us
                </h2>
                <p className="text-gray-700 mb-4">
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700 mb-2"><strong>Email:</strong> privacy@textvault.app</p>
                  <p className="text-gray-700 mb-2"><strong>Support:</strong> support@textvault.app</p>
                  <p className="text-gray-700"><strong>Response Time:</strong> We aim to respond within 48 hours</p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
