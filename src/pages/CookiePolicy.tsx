import React from 'react'
import { Cookie, Settings, Info } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function CookiePolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AppHeader maxWidthClass="max-w-4xl" />

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Cookie className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-900">Cookie Policy</h1>
            </div>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Info className="w-6 h-6 text-indigo-600" />
                What Are Cookies?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Cookies are small text files that are stored on your device when you visit a website. 
                They help websites remember information about your visit, which can make it easier to 
                visit the site again and make the site more useful to you.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Text Vault App uses cookies and similar technologies to provide and improve our service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Cookies</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Essential Cookies</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-blue-800 text-sm mb-2">
                  <strong>These cookies are necessary for the website to function and cannot be switched off.</strong>
                </p>
                <ul className="list-disc list-inside text-blue-700 text-sm space-y-1">
                  <li><strong>Authentication:</strong> To keep you logged in to your account</li>
                  <li><strong>Security:</strong> To protect against cross-site request forgery</li>
                  <li><strong>Session Management:</strong> To maintain your session across pages</li>
                </ul>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Functional Cookies</h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-green-800 text-sm mb-2">
                  <strong>These cookies enhance functionality and personalization.</strong>
                </p>
                <ul className="list-disc list-inside text-green-700 text-sm space-y-1">
                  <li><strong>Preferences:</strong> To remember your settings and preferences</li>
                  <li><strong>Language:</strong> To remember your language preference</li>
                  <li><strong>Theme:</strong> To remember your display preferences</li>
                </ul>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Analytics Cookies</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-yellow-800 text-sm mb-2">
                  <strong>These cookies help us understand how you use our service.</strong>
                </p>
                <ul className="list-disc list-inside text-yellow-700 text-sm space-y-1">
                  <li><strong>Usage Statistics:</strong> To understand which features are most popular</li>
                  <li><strong>Performance:</strong> To identify and fix performance issues</li>
                  <li><strong>Error Tracking:</strong> To detect and resolve technical problems</li>
                </ul>
                <p className="text-yellow-700 text-xs mt-2">
                  Note: We do not use third-party analytics services that track you across other websites.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Chrome Extension Storage</h2>
              <p className="text-gray-700 mb-4">
                Our Chrome extension uses browser storage mechanisms to function properly:
              </p>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Local Storage</h3>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li><strong>Authentication Tokens:</strong> To keep you logged in to the extension</li>
                <li><strong>User Preferences:</strong> To remember your extension settings</li>
                <li><strong>Temporary Data:</strong> To cache data for better performance</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Session Storage</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li><strong>Temporary Session Data:</strong> Cleared when you close your browser</li>
                <li><strong>Form Data:</strong> To preserve your input during capture creation</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Third-Party Cookies</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Supabase</h3>
              <p className="text-gray-700 mb-4">
                We use Supabase for authentication and data storage. Supabase may set cookies for:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Authentication and session management</li>
                <li>Security and fraud prevention</li>
                <li>Service functionality</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Payment Processors</h3>
              <p className="text-gray-700 mb-4">
                When you upgrade to Pro, our payment processors may set cookies for:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Secure payment processing</li>
                <li>Fraud detection and prevention</li>
                <li>Transaction completion</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Settings className="w-6 h-6 text-indigo-600" />
                Managing Your Cookie Preferences
              </h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Browser Settings</h3>
              <p className="text-gray-700 mb-4">
                You can control cookies through your browser settings:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li><strong>Chrome:</strong> Settings → Privacy and security → Cookies and other site data</li>
                <li><strong>Firefox:</strong> Settings → Privacy & Security → Cookies and Site Data</li>
                <li><strong>Safari:</strong> Preferences → Privacy → Cookies and website data</li>
                <li><strong>Edge:</strong> Settings → Cookies and site permissions → Cookies and site data</li>
              </ul>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                <p className="text-orange-800 text-sm">
                  <strong>Important:</strong> Disabling essential cookies may prevent Text Capture Pro from 
                  functioning properly. You may not be able to log in or use certain features.
                </p>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Extension Storage</h3>
              <p className="text-gray-700 mb-4">
                To clear extension storage:
              </p>
              <ol className="list-decimal list-inside text-gray-700 space-y-2">
                <li>Go to Chrome Extensions (chrome://extensions/)</li>
                <li>Find Text Capture Pro</li>
                <li>Click "Details"</li>
                <li>Scroll down and click "Extension options" or use the popup settings</li>
                <li>Use the logout function to clear stored authentication data</li>
              </ol>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Cookie Retention</h2>
              <p className="text-gray-700 mb-4">
                Different types of cookies are retained for different periods:
              </p>
              
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Cookie Type</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Retention Period</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-700">Session Cookies</td>
                      <td className="px-4 py-3 text-sm text-gray-700">Until browser closes</td>
                      <td className="px-4 py-3 text-sm text-gray-700">Temporary session data</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-700">Authentication</td>
                      <td className="px-4 py-3 text-sm text-gray-700">30 days</td>
                      <td className="px-4 py-3 text-sm text-gray-700">Keep you logged in</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-700">Preferences</td>
                      <td className="px-4 py-3 text-sm text-gray-700">1 year</td>
                      <td className="px-4 py-3 text-sm text-gray-700">Remember your settings</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-700">Analytics</td>
                      <td className="px-4 py-3 text-sm text-gray-700">90 days</td>
                      <td className="px-4 py-3 text-sm text-gray-700">Usage statistics</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Updates to This Policy</h2>
              <p className="text-gray-700 mb-4">
                We may update this Cookie Policy from time to time to reflect changes in our practices 
                or for other operational, legal, or regulatory reasons.
              </p>
              <p className="text-gray-700">
                We will notify you of any material changes by updating the "Last updated" date at the 
                top of this policy and, where appropriate, provide additional notice.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Us</h2>
              <p className="text-gray-700 mb-4">
                If you have any questions about our use of cookies or this Cookie Policy, please contact us:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 mb-2"><strong>Email:</strong> privacy@textvault.app</p>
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