import React from 'react'
import { Scale, AlertTriangle, CheckCircle } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AppHeader maxWidthClass="max-w-4xl" />

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Scale className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
            </div>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Agreement to Terms</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                By accessing and using Text Vault App ("the Service"), you accept and agree to be bound by the terms and provision of this agreement.
              </p>
              <p className="text-gray-700 leading-relaxed">
                If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Description of Service</h2>
              <p className="text-gray-700 mb-4">
                Text Vault App is a Chrome extension and web application that allows users to:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Capture and save text content from websites</li>
                <li>Organize captures with tags and folders (Pro users)</li>
                <li>Search and filter saved content</li>
                <li>Export captured data</li>
                <li>Sync data across devices</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">User Accounts</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Creation</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>You must provide accurate and complete information when creating an account</li>
                <li>You are responsible for maintaining the security of your account credentials</li>
                <li>You must be at least 13 years old to create an account</li>
                <li>One account per person; multiple accounts are not permitted</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Responsibility</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>You are responsible for all activities that occur under your account</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
                <li>We are not liable for any loss or damage from unauthorized account access</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Subscription Plans</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Free Plan</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Limited to 25 saved messages</li>
                <li>Can only save from ChatGPT websites</li>
                <li>Basic capture and search functionality</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Pro Plan</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Unlimited saved messages</li>
                <li>Save from any website</li>
                <li>Advanced organization with folders and tags</li>
                <li>Enhanced search and filtering</li>
                <li>Export capabilities</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Billing and Payment</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Pro subscriptions are billed monthly ($3) or yearly ($15)</li>
                <li>Payments are processed securely through third-party payment providers</li>
                <li>Subscriptions automatically renew unless cancelled</li>
                <li>Refunds are handled on a case-by-case basis</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
                Acceptable Use Policy
              </h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Permitted Uses</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Personal and professional text organization</li>
                <li>Research and educational purposes</li>
                <li>Content curation and note-taking</li>
                <li>Legitimate business use</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Prohibited Uses</h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800 font-semibold mb-2">You may NOT use the Service to:</p>
                <ul className="list-disc list-inside text-red-700 space-y-2">
                  <li>Capture or store copyrighted content without permission</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Infringe on intellectual property rights</li>
                  <li>Store malicious code, viruses, or harmful content</li>
                  <li>Attempt to reverse engineer or hack the Service</li>
                  <li>Share account credentials with others</li>
                  <li>Use the Service for spam or unsolicited communications</li>
                  <li>Capture sensitive personal information of others without consent</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Content and Data</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Your Content</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>You retain ownership of all content you capture and store</li>
                <li>You are responsible for ensuring you have the right to capture and store content</li>
                <li>You grant us a limited license to store and process your content to provide the Service</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Data Backup and Loss</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>We implement reasonable backup procedures but cannot guarantee against data loss</li>
                <li>You are encouraged to regularly export your important data</li>
                <li>We are not liable for any data loss or corruption</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Service Availability</h2>
              <p className="text-gray-700 mb-4">
                We strive to provide reliable service but cannot guarantee:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>100% uptime or uninterrupted service</li>
                <li>Compatibility with all websites or browsers</li>
                <li>Error-free operation</li>
                <li>Continued availability of specific features</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Termination</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">By You</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>You may terminate your account at any time</li>
                <li>Cancellation takes effect at the end of your current billing period</li>
                <li>You can request immediate account deletion</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">By Us</h3>
              <p className="text-gray-700 mb-4">
                We may terminate or suspend your account if you:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Violate these Terms of Service</li>
                <li>Engage in prohibited activities</li>
                <li>Fail to pay subscription fees</li>
                <li>Provide false information</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Disclaimers and Limitations</h2>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">Service "As Is"</h3>
                <p className="text-yellow-700 text-sm">
                  The Service is provided "as is" without warranties of any kind, either express or implied, 
                  including but not limited to warranties of merchantability, fitness for a particular purpose, 
                  or non-infringement.
                </p>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Limitation of Liability</h3>
              <p className="text-gray-700 mb-4">
                To the maximum extent permitted by law, we shall not be liable for any indirect, 
                incidental, special, consequential, or punitive damages, including but not limited to:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Loss of data or content</li>
                <li>Loss of profits or business opportunities</li>
                <li>Service interruptions</li>
                <li>Third-party actions or content</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Changes to Terms</h2>
              <p className="text-gray-700 mb-4">
                We reserve the right to modify these terms at any time. We will notify users of significant changes by:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Email notification</li>
                <li>In-app notification</li>
                <li>Updating this page with the new terms</li>
              </ul>
              <p className="text-gray-700 mt-4">
                Continued use of the Service after changes constitutes acceptance of the new terms.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">No Warranty for Compatibility</h2>
              <p className="text-gray-700 mb-4">
                We do not guarantee compatibility with all browser extensions, operating systems, or third-party websites.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Changes to Pricing</h2>
              <p className="text-gray-700 mb-4">
                We reserve the right to change pricing in the future. Users will be notified in advance and given the opportunity to cancel before any pricing change takes effect.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Governing Law</h2>
              <p className="text-gray-700">
              These terms shall be governed by and construed in accordance with the laws of the State of Gujarat, India,
              without regard to its conflict of law provisions. Any disputes shall be resolved in the courts of Ahmedabad, Gujarat.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                Contact Information
              </h2>
              <p className="text-gray-700 mb-4">
                For questions about these Terms of Service, please contact us:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 mb-2"><strong>Email:</strong> contact@textvault.app</p>
                <p className="text-gray-700 mb-2"><strong>Support:</strong> support@textvault.app</p>
                <p className="text-gray-700"><strong>Response Time:</strong> We aim to respond within 48 hours</p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}