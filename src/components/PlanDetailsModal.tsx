import React, { useState } from 'react'
import { X, User, Crown, Calendar, Clock, ArrowDown } from 'lucide-react'
import { Profile } from '../types/database'
import { supabase } from '../lib/supabase'
import { handlePaymentSuccess } from '../lib/paymentService'

interface PlanDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  userEmail: string
  profile: Profile | null
  onPlanChange?: () => void
}

export function PlanDetailsModal({ isOpen, onClose, userEmail, profile, onPlanChange }: PlanDetailsModalProps) {
  const [isDowngrading, setIsDowngrading] = useState(false)
  
  if (!isOpen || !profile) return null

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const calculatePlanEndDate = () => {
    if (profile.plan === 'free') {
      return 'N/A (Free Plan)'
    }

    // Handle trial users
    if (profile.payment_status === 'trial' && profile.sub_expires_at) {
      const expiresAt = new Date(profile.sub_expires_at)
      const now = new Date()
      const daysLeft = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24))
      const hoursLeft = Math.ceil((expiresAt - now) / (1000 * 60 * 60))
      
      if (daysLeft > 1) {
        return `Trial ends in ${daysLeft} days`
      } else if (hoursLeft > 1) {
        return `Trial ends in ${hoursLeft} hours`
      } else {
        return 'Trial expires soon'
      }
    }

    if (!profile.created_at) {
      return 'Unknown'
    }

    const startDate = new Date(profile.created_at)
    const endDate = new Date(startDate)

    if (profile.billing_cycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1)
    } else {
      endDate.setMonth(endDate.getMonth() + 1)
    }

    return formatDate(endDate.toISOString())
  }

  const getPlanDisplayName = () => {
    if (profile.plan === 'pro') {
      if (profile.payment_status === 'trial') {
        return 'Pro (7-Day Trial)'
      }
      return `Pro (${profile.billing_cycle === 'yearly' ? 'Yearly' : 'Monthly'})`
    }
    return 'Free'
  }

  const getBillingCycleInfo = () => {
    if (profile.plan === 'free') {
      return 'No billing cycle (Free plan)'
    }
    if (profile.payment_status === 'trial') {
      return 'Free trial (No billing)'
    }
    return profile.billing_cycle === 'yearly' ? 'Billed annually' : 'Billed monthly'
  }

  const handleDowngrade = async () => {
    if (!confirm('Are you sure you want to downgrade to Free plan? You will lose access to Pro features immediately.')) {
      return
    }
    
    setIsDowngrading(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          plan: 'free',
          payment_status: null,
          sub_started_at: null,
          sub_expires_at: null,
          is_active: false,
          billing_cycle: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id)
      
      if (error) throw error
      
      alert('Successfully downgraded to Free plan')
      onPlanChange?.()
      onClose()
    } catch (error) {
      console.error('Downgrade error:', error)
      alert('Failed to downgrade plan. Please try again.')
    } finally {
      setIsDowngrading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <User className="w-6 h-6 text-white" />
            <h2 className="text-xl font-semibold text-white">Plan Details</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* User Email */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-gray-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
                User Email
              </h3>
              <p className="text-gray-900 font-medium break-all">{userEmail}</p>
            </div>
          </div>

          {/* Plan Name */}
          <div className="flex items-start gap-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              profile.plan === 'pro' 
                ? 'bg-gradient-to-r from-yellow-100 to-yellow-200' 
                : 'bg-gray-100'
            }`}>
              {profile.plan === 'pro' ? (
                <Crown className="w-5 h-5 text-yellow-600" />
              ) : (
                <User className="w-5 h-5 text-gray-600" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
                Current Plan
              </h3>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  profile.plan === 'pro'
                    ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {getPlanDisplayName()}
                </span>
              </div>
            </div>
          </div>

          {/* Billing Cycle */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-1">
                Billing Cycle
              </h3>
              <p className="text-gray-900 font-medium">{getBillingCycleInfo()}</p>
            </div>
          </div>

          {/* Plan Dates */}
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                Plan Duration
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Start Date:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {formatDate(profile.created_at)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    {profile.plan === 'free' ? 'Status:' : 'Next Billing:'}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {calculatePlanEndDate()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Usage Info for Free Plan */}
          {profile.plan === 'free' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-yellow-600" />
                <h4 className="text-sm font-medium text-yellow-800">Usage Information</h4>
              </div>
              <p className="text-sm text-yellow-700">
                Messages used: <span className="font-semibold">{profile.messages_count}/25</span>
              </p>
              <p className="text-xs text-yellow-600 mt-1">
                Upgrade to Pro for unlimited messages and more features
              </p>
            </div>
          )}

          {/* Pro Plan Benefits */}
          {profile.plan === 'pro' && (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-4 h-4 text-indigo-600" />
                <h4 className="text-sm font-medium text-indigo-800">Pro Benefits Active</h4>
              </div>
              <ul className="text-sm text-indigo-700 space-y-1">
                <li>✅ Unlimited saved messages</li>
                <li>✅ Save from any website</li>
                <li>✅ Organize with folders & tags</li>
                <li>✅ Advanced search & filters</li>
                <li>✅ Date range filtering</li>
                <li>✅ Export capabilities</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 space-y-3">
          {profile.plan === 'pro' && (
            <button
              onClick={handleDowngrade}
              disabled={isDowngrading}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
            >
              <ArrowDown className="w-4 h-4" />
              {isDowngrading ? 'Downgrading...' : 'Downgrade to Free'}
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}