import React from 'react'
import { Trash2, Shield, Clock, CheckCircle } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'

export function DataDeletionPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <AppHeader maxWidthClass="max-w-4xl" />

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <Trash2 className="w-8 h-8 text-indigo-600" />
              <h1 className="text-3xl font-bold text-gray-900">Data Deletion Policy</h1>
            </div>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Overview</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                At Text Vault App, we respect your right to control your personal data. This Data Deletion Policy 
                explains how you can request deletion of your data, what data is deleted, and our data retention practices.
              </p>
              <p className="text-gray-700 leading-relaxed">
                We are committed to providing you with clear and accessible ways to manage and delete your information.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Your Right to Data Deletion</h2>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-semibold text-blue-800 mb-2 flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Your Rights Include:
                </h3>
                <ul className="list-disc list-inside text-blue-700 space-y-2">
                  <li>Request deletion of your personal data</li>
                  <li>Request deletion of specific captures or content</li>
                  <li>Request complete account closure and data removal</li>
                  <li>Receive confirmation when deletion is complete</li>
                </ul>
              </div>

              <p className="text-gray-700">
                These rights are provided in accordance with applicable privacy laws including GDPR, CCPA, and other regional data protection regulations.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Types of Data Deletion</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">1. Individual Capture Deletion</h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-green-800 mb-2"><strong>What you can do:</strong></p>
                <ul className="list-disc list-inside text-green-700 space-y-1">
                  <li>Delete individual captures from your dashboard</li>
                  <li>Remove specific tags or folders</li>
                  <li>Edit or modify capture content</li>
                </ul>
                <p className="text-green-700 text-sm mt-2">
                  <strong>Timeline:</strong> Immediate deletion from active systems, permanent removal within 30 days from backups.
                </p>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">2. Partial Account Data Deletion</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-yellow-800 mb-2"><strong>What you can request:</strong></p>
                <ul className="list-disc list-inside text-yellow-700 space-y-1">
                  <li>Delete all captures while keeping account active</li>
                  <li>Remove specific categories of data</li>
                  <li>Clear usage history and analytics data</li>
                </ul>
                <p className="text-yellow-700 text-sm mt-2">
                  <strong>Timeline:</strong> Processed within 7 business days, permanent removal within 30 days.
                </p>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">3. Complete Account Deletion</h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800 mb-2"><strong>What gets deleted:</strong></p>
                <ul className="list-disc list-inside text-red-700 space-y-1">
                  <li>All captured text content and metadata</li>
                  <li>Account information and profile data</li>
                  <li>Usage statistics and preferences</li>
                  <li>Subscription and billing history (after legal retention period)</li>
                </ul>
                <p className="text-red-700 text-sm mt-2">
                  <strong>Timeline:</strong> Account deactivated immediately, complete deletion within 30 days.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">How to Request Data Deletion</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Self-Service Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Dashboard</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Delete individual captures</li>
                    <li>• Remove folders and tags</li>
                    <li>• Export data before deletion</li>
                  </ul>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Extension Popup</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Delete recent captures</li>
                    <li>• Clear local storage</li>
                    <li>• Logout and clear session</li>
                  </ul>
                </div>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Email Requests</h3>
              <p className="text-gray-700 mb-4">
                For complete account deletion or complex requests, email us at:
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <p className="text-gray-700 mb-2"><strong>Email:</strong> privacy@textcapturepro.com</p>
                <p className="text-gray-700 mb-2"><strong>Subject:</strong> Data Deletion Request</p>
                <p className="text-gray-700 text-sm">
                  <strong>Include:</strong> Your registered email address and specific deletion requirements
                </p>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Required Information</h3>
              <p className="text-gray-700 mb-2">To process your deletion request, please provide:</p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Your registered email address</li>
                <li>Account verification (we may ask security questions)</li>
                <li>Specific data you want deleted</li>
                <li>Reason for deletion (optional but helpful)</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Clock className="w-6 h-6 text-indigo-600" />
                Deletion Timeline and Process
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Request Received</h4>
                    <p className="text-gray-700 text-sm">We acknowledge your request within 24 hours</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-yellow-600 font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Identity Verification</h4>
                    <p className="text-gray-700 text-sm">We verify your identity to protect your data (1-2 business days)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-orange-600 font-semibold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Data Export Option</h4>
                    <p className="text-gray-700 text-sm">We offer to export your data before deletion (optional)</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-red-600 font-semibold text-sm">4</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Active System Deletion</h4>
                    <p className="text-gray-700 text-sm">Data removed from active systems immediately</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Complete Deletion</h4>
                    <p className="text-gray-700 text-sm">Permanent removal from all systems including backups (within 30 days)</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data We Cannot Delete</h2>
              
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                <h3 className="text-lg font-semibold text-orange-800 mb-2">Legal Retention Requirements</h3>
                <p className="text-orange-700 text-sm mb-2">
                  Some data must be retained for legal, regulatory, or security purposes:
                </p>
                <ul className="list-disc list-inside text-orange-700 text-sm space-y-1">
                  <li>Financial records and transaction history (7 years)</li>
                  <li>Tax-related information (as required by law)</li>
                  <li>Security logs and fraud prevention data (2 years)</li>
                  <li>Legal dispute records (until resolution + statute of limitations)</li>
                </ul>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Anonymized Data</h3>
              <p className="text-gray-700 mb-4">
                We may retain anonymized, aggregated data that cannot be linked back to you for:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Service improvement and analytics</li>
                <li>Research and development</li>
                <li>Statistical reporting</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Third-Party Data</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Supabase</h3>
              <p className="text-gray-700 mb-4">
                Your data stored in Supabase will be deleted according to their data retention policies. 
                We ensure that our data processing agreement with Supabase includes:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Right to request data deletion</li>
                <li>Confirmation of deletion completion</li>
                <li>Compliance with data protection regulations</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Payment Processors</h3>
              <p className="text-gray-700 mb-4">
                Payment-related data may be subject to the retention policies of our payment processors. 
                We will coordinate with them to delete data where legally permissible.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Confirmation and Verification</h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">Deletion Confirmation</h3>
              <p className="text-gray-700 mb-4">
                Once deletion is complete, we will send you a confirmation email including:
              </p>
              <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
                <li>Date and time of deletion</li>
                <li>Types of data deleted</li>
                <li>Any data retained for legal reasons</li>
                <li>Reference number for your records</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Verification Process</h3>
              <p className="text-gray-700">
                To protect against unauthorized deletion requests, we may ask you to verify your identity through:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>Email verification from your registered account</li>
                <li>Security questions about your account</li>
                <li>Recent activity verification</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-700 mb-4">
                For data deletion requests or questions about this policy:
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 mb-2"><strong>Email:</strong> privacy@textvault.app</p>
                <p className="text-gray-700 mb-2"><strong>Subject Line:</strong> Data Deletion Request</p>
                <p className="text-gray-700 mb-2"><strong>Response Time:</strong> Within 24 hours for acknowledgment</p>
                <p className="text-gray-700"><strong>Completion Time:</strong> Within 30 days for full deletion</p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}