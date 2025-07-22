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
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Eye className="w-6 h-6 text-indigo-600" />
                  Overview
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Text Vault App ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Chrome extension and web dashboard.
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <p className="text-gray-800 text-sm">
                    <strong>How the Extension Works:</strong> This extension allows users to save manually selected text from websites to their personal dashboard on Text Vault App. The extension only captures content when the user highlights text and clicks the extension. We do not collect any data in the background. All saved content is tied to the user’s account and stored securely.
                  </p>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  By using Text Vault App, you agree to the collection and use of information in accordance with this policy.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Database className="w-6 h-6 text-indigo-600" />
                  Information We Collect
                </h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Personal Information</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Email Address:</strong> Used for account creation, authentication, and communication</li>
                  <li><strong>User ID:</strong> Automatically generated unique identifier for your account</li>
                  <li><strong>Plan Information:</strong> Your subscription plan (Free or Pro) and billing cycle</li>
                  <li><strong>Usage Statistics:</strong> Message count and feature usage for plan management</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Content Data</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Captured Text:</strong> Text content you choose to save using our extension</li>
                  <li><strong>Source URLs:</strong> Website addresses where text was captured</li>
                  <li><strong>Titles:</strong> Page titles or custom titles you assign to captures</li>
                  <li><strong>Tags:</strong> Organizational tags you add to your captures</li>
                  <li><strong>Folders:</strong> Folder names and organization structure (Pro users only)</li>
                  <li><strong>Timestamps:</strong> When captures were created and last modified</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Technical Information</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li><strong>Browser Information:</strong> Chrome extension version and basic browser data</li>
                  <li><strong>Usage Patterns:</strong> How you interact with the extension (for improving functionality)</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Your Information</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Primary Functionality</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li>Store and organize your captured text content</li>
                  <li>Provide search and filtering capabilities</li>
                  <li>Sync data across your devices</li>
                  <li>Manage your account and subscription plan</li>
                  <li>Authenticate and secure your account</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Communication</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Service Updates:</strong> Important notifications about the extension</li>
                  <li><strong>New Features:</strong> Announcements about new functionality</li>
                  <li><strong>Reminders:</strong> Occasional reminders about unused features or plan limits</li>
                  <li><strong>Support:</strong> Responding to your questions and providing assistance</li>
                </ul>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 text-sm">
                    <strong>Note:</strong> We only send emails related to the extension's functionality and your account. 
                    You can opt out of non-essential communications at any time by contacting us.
                  </p>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Usage Restrictions</h2>
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-4">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">Our Commitment to Your Privacy</h3>
                  <p className="text-green-700 mb-4">
                    We are committed to protecting your privacy and using your data responsibly. Your data is:
                  </p>
                  <ul className="list-disc list-inside text-green-700 space-y-2">
                    <li><strong>Not sold to third parties:</strong> We never sell, rent, or trade your personal information or captured content to any third parties</li>
                    <li><strong>Not used for unrelated purposes:</strong> Your data is only used for Text Vault App's core functionality and is not used or transferred for purposes unrelated to the app's primary features</li>
                    <li><strong>Not used for financial decisions:</strong> Your data is not used or transferred to determine creditworthiness or for lending purposes</li>
                  </ul>
                </div>
                <p className="text-gray-700">
                  These restrictions are fundamental to our privacy practices and will remain in effect as long as you use Text Vault App.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Flow Transparency</h2>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <ul className="list-disc list-inside text-yellow-800 text-sm space-y-2">
                    <li>The extension sends user-highlighted content to your web app (with their account).</li>
                    <li>The data is only sent on user action.</li>
                    <li>The data is stored securely in their private dashboard.</li>
                    <li>You don’t share or sell the content.</li>
                    <li>Users can delete their saved content.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Storage and Security</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Storage Location</h3>
                <p className="text-gray-700 mb-4">
                  Your data is securely stored using Supabase, a trusted backend-as-a-service provider. 
                  Supabase uses industry-standard security measures including:
                </p>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li>Encryption at rest and in transit (HTTPS/TLS)</li>
                  <li>Row-level security to ensure data isolation</li>
                  <li>Regular security audits and compliance certifications</li>
                  <li>Secure data centers with physical security measures</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Access Controls</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Only you can access your captured content</li>
                  <li>We implement strict access controls and authentication</li>
                  <li>No unauthorized access to your personal data</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Sharing and Disclosure</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Third-Party Services</h3>
                <p className="text-gray-700 mb-4">
                  We share your data only with essential service providers:
                </p>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Supabase:</strong> Database and authentication services</li>
                  <li><strong>Payment Processors:</strong> For Pro plan subscriptions (when implemented)</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Legal Requirements</h3>
                <p className="text-gray-700 mb-4">
                  We may disclose your information if required by law or to:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Comply with legal processes or government requests</li>
                  <li>Protect our rights, property, or safety</li>
                  <li>Prevent fraud or security threats</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Rights and Choices</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Data Access and Control</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Access:</strong> View all your captured data through the dashboard</li>
                  <li><strong>Modify:</strong> Edit or update your captures and account information</li>
                  <li><strong>Delete:</strong> Remove individual captures or your entire account</li>
                  <li><strong>Export:</strong> Download your data in text or JSON format</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Deletion</h3>
                <p className="text-gray-700 mb-4">
                  You can delete your account at any time by contacting us. Upon deletion:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>All your captured content will be permanently removed</li>
                  <li>Your account information will be deleted</li>
                  <li>This action cannot be undone</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Retention</h2>
                <p className="text-gray-700 mb-4">
                  We retain your information for as long as your account is active or as needed to provide services. 
                  Specifically:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li><strong>Account Data:</strong> Retained until account deletion</li>
                  <li><strong>Captured Content:</strong> Retained until you delete it or close your account</li>
                  <li><strong>Usage Data:</strong> Retained for up to 2 years for service improvement</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Children's Privacy</h2>
                <p className="text-gray-700">
                  Text Vault is not intended for use by children under 13 years of age.
                  We do not knowingly collect personal information from children under 13. 
                  If we become aware that we have collected such information, we will take steps to delete it promptly.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Changes to This Policy</h2>
                <p className="text-gray-700 mb-4">
                  We may update this Privacy Policy from time to time. We will notify you of any changes by:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Posting the new Privacy Policy on this page</li>
                  <li>Updating the "Last updated" date</li>
                  <li>Sending an email notification for significant changes</li>
                </ul>
              </section>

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
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Eye className="w-6 h-6 text-indigo-600" />
                  Overview
                </h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Text Vault App ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Chrome extension and web dashboard.
                </p>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <p className="text-gray-800 text-sm">
                    <strong>How the Extension Works:</strong> This extension allows users to save manually selected text from websites to their personal dashboard on Text Vault App. The extension only captures content when the user highlights text and clicks the extension. We do not collect any data in the background. All saved content is tied to the user’s account and stored securely.
                  </p>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  By using Text Vault App, you agree to the collection and use of information in accordance with this policy.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Database className="w-6 h-6 text-indigo-600" />
                  Information We Collect
                </h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Personal Information</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Email Address:</strong> Used for account creation, authentication, and communication</li>
                  <li><strong>User ID:</strong> Automatically generated unique identifier for your account</li>
                  <li><strong>Plan Information:</strong> Your subscription plan (Free or Pro) and billing cycle</li>
                  <li><strong>Usage Statistics:</strong> Message count and feature usage for plan management</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Content Data</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Captured Text:</strong> Text content you choose to save using our extension</li>
                  <li><strong>Source URLs:</strong> Website addresses where text was captured</li>
                  <li><strong>Titles:</strong> Page titles or custom titles you assign to captures</li>
                  <li><strong>Tags:</strong> Organizational tags you add to your captures</li>
                  <li><strong>Folders:</strong> Folder names and organization structure (Pro users only)</li>
                  <li><strong>Timestamps:</strong> When captures were created and last modified</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Technical Information</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li><strong>Browser Information:</strong> Chrome extension version and basic browser data</li>
                  <li><strong>Usage Patterns:</strong> How you interact with the extension (for improving functionality)</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Your Information</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Primary Functionality</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li>Store and organize your captured text content</li>
                  <li>Provide search and filtering capabilities</li>
                  <li>Sync data across your devices</li>
                  <li>Manage your account and subscription plan</li>
                  <li>Authenticate and secure your account</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Communication</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Service Updates:</strong> Important notifications about the extension</li>
                  <li><strong>New Features:</strong> Announcements about new functionality</li>
                  <li><strong>Reminders:</strong> Occasional reminders about unused features or plan limits</li>
                  <li><strong>Support:</strong> Responding to your questions and providing assistance</li>
                </ul>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 text-sm">
                    <strong>Note:</strong> We only send emails related to the extension's functionality and your account. 
                    You can opt out of non-essential communications at any time by contacting us.
                  </p>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Usage Restrictions</h2>
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-4">
                  <h3 className="text-lg font-semibold text-green-800 mb-3">Our Commitment to Your Privacy</h3>
                  <p className="text-green-700 mb-4">
                    We are committed to protecting your privacy and using your data responsibly. Your data is:
                  </p>
                  <ul className="list-disc list-inside text-green-700 space-y-2">
                    <li><strong>Not sold to third parties:</strong> We never sell, rent, or trade your personal information or captured content to any third parties</li>
                    <li><strong>Not used for unrelated purposes:</strong> Your data is only used for Text Vault App's core functionality and is not used or transferred for purposes unrelated to the app's primary features</li>
                    <li><strong>Not used for financial decisions:</strong> Your data is not used or transferred to determine creditworthiness or for lending purposes</li>
                  </ul>
                </div>
                <p className="text-gray-700">
                  These restrictions are fundamental to our privacy practices and will remain in effect as long as you use Text Vault App.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Flow Transparency</h2>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <ul className="list-disc list-inside text-yellow-800 text-sm space-y-2">
                    <li>The extension sends user-highlighted content to the web app (with their account).</li>
                    <li>The data is only sent on user action.</li>
                    <li>The data is stored securely in their private dashboard.</li>
                    <li>We don’t share or sell the content.</li>
                    <li>Users can delete their saved content.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Storage and Security</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Storage Location</h3>
                <p className="text-gray-700 mb-4">
                  Your data is securely stored using Supabase, a trusted backend-as-a-service provider. 
                  Supabase uses industry-standard security measures including:
                </p>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li>Encryption at rest and in transit (HTTPS/TLS)</li>
                  <li>Row-level security to ensure data isolation</li>
                  <li>Regular security audits and compliance certifications</li>
                  <li>Secure data centers with physical security measures</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Access Controls</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Only you can access your captured content</li>
                  <li>We implement strict access controls and authentication</li>
                  <li>No unauthorized access to your personal data</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Sharing and Disclosure</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Third-Party Services</h3>
                <p className="text-gray-700 mb-4">
                  We share your data only with essential service providers:
                </p>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Supabase:</strong> Database and authentication services</li>
                  <li><strong>Payment Processors:</strong> For Pro plan subscriptions (when implemented)</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Legal Requirements</h3>
                <p className="text-gray-700 mb-4">
                  We may disclose your information if required by law or to:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Comply with legal processes or government requests</li>
                  <li>Protect our rights, property, or safety</li>
                  <li>Prevent fraud or security threats</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Rights and Choices</h2>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Data Access and Control</h3>
                <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                  <li><strong>Access:</strong> View all your captured data through the dashboard</li>
                  <li><strong>Modify:</strong> Edit or update your captures and account information</li>
                  <li><strong>Delete:</strong> Remove individual captures or your entire account</li>
                  <li><strong>Export:</strong> Download your data in text or JSON format</li>
                </ul>

                <h3 className="text-xl font-semibold text-gray-800 mb-3">Account Deletion</h3>
                <p className="text-gray-700 mb-4">
                  You can delete your account at any time by contacting us. Upon deletion:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>All your captured content will be permanently removed</li>
                  <li>Your account information will be deleted</li>
                  <li>This action cannot be undone</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Retention</h2>
                <p className="text-gray-700 mb-4">
                  We retain your information for as long as your account is active or as needed to provide services. 
                  Specifically:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li><strong>Account Data:</strong> Retained until account deletion</li>
                  <li><strong>Captured Content:</strong> Retained until you delete it or close your account</li>
                  <li><strong>Usage Data:</strong> Retained for up to 2 years for service improvement</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Children's Privacy</h2>
                <p className="text-gray-700">
                  Text Vault is not intended for use by children under 13 years of age.
                  We do not knowingly collect personal information from children under 13. 
                  If we become aware that we have collected such information, we will take steps to delete it promptly.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">Changes to This Policy</h2>
                <p className="text-gray-700 mb-4">
                  We may update this Privacy Policy from time to time. We will notify you of any changes by:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Posting the new Privacy Policy on this page</li>
                  <li>Updating the "Last updated" date</li>
                  <li>Sending an email notification for significant changes</li>
                </ul>
              </section>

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
