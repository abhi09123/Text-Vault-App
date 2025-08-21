import React from 'react'
import { Link } from 'react-router-dom'
import { Crown, Check, AlertCircle, Gift } from 'lucide-react'
import { Profile } from '../types/database'

interface UpgradePromptProps {
  messagesCount: number
  profile: Profile | null
  onStartTrial?: () => Promise<void>
}

export function UpgradePrompt({ messagesCount, profile, onStartTrial }: UpgradePromptProps) {
  // Don't render if profile is not loaded yet
  if (!profile) {
    return null
  }
  
  // Calculate daily usage
  const today = new Date().toISOString().split('T')[0]
  const dailyCount = profile.last_message_date === today ? (profile.daily_messages_count || 0) : 0
  const isNearLimit = dailyCount >= 1
  const isAtLimit = dailyCount >= 2
  const canStartTrial = profile.plan === 'free' && profile.trial_used !== true
  
  return (
    <div className={`mb-8 rounded-xl border-2 ${
      isAtLimit 
        ? 'bg-red-50 border-red-200' 
        : isNearLimit 
        ? 'bg-yellow-50 border-yellow-200' 
        : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200'
    }`}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            isAtLimit 
              ? 'bg-red-100' 
              : isNearLimit 
              ? 'bg-yellow-100' 
              : 'bg-gradient-to-r from-indigo-100 to-purple-100'
          }`}>
            {isAtLimit ? (
              <AlertCircle className="w-6 h-6 text-red-600" />
            ) : (
              <Crown className="w-6 h-6 text-indigo-600" />
            )}
          </div>
          
          <div className="flex-1">
            <h3 className={`text-lg font-semibold mb-2 ${
              isAtLimit ? 'text-red-900' : isNearLimit ? 'text-yellow-900' : 'text-gray-900'
            }`}>
              {isAtLimit 
                ? 'Daily Limit Reached!' 
                : isNearLimit 
                ? 'Approaching Daily Limit' 
                : 'Upgrade to Pro for More Features'
              }
            </h3>
            
            <p className={`text-sm mb-4 ${
              isAtLimit ? 'text-red-700' : isNearLimit ? 'text-yellow-700' : 'text-gray-600'
            }`}>
              {isAtLimit 
                ? `You've used your 2 daily messages. Upgrade to Pro for unlimited captures or try again tomorrow.`
                : isNearLimit 
                ? `You've used ${dailyCount}/2 daily messages. Consider upgrading to Pro for unlimited access.`
                : 'Upgrade to Pro for unlimited messages and advanced features.'}
            </p>
            <p className="text-xs text-gray-500 self-center">
              Secure payment processing required
            </p>
            
            {/* Free Trial CTA */}
            {canStartTrial && onStartTrial && (
              <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-100 to-emerald-200 rounded-full flex items-center justify-center">
                    <Gift className="w-4 h-4 text-green-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-green-900">Try Pro Free for 7 Days!</h4>
                </div>
                <p className="text-sm text-green-700 mb-4">
                  Get full access to all Pro features with no credit card required. Cancel anytime.
                </p>
                <button
                  onClick={onStartTrial}
                  className="inline-flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-sm hover:shadow-md font-medium"
                >
                  <Gift className="w-4 h-4" />
                  Start 7-Day Free Trial
                </button>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Free Plan */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-2">Free Plan</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    2 messages per day
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    ChatGPT only
                  </li>
                  <li className="flex items-center gap-2 opacity-50">
                    <span className="w-4 h-4 text-gray-400">×</span>
                    No folders or tags
                  </li>
                  <li className="flex items-center gap-2 opacity-50">
                    <span className="w-4 h-4 text-gray-400">×</span>
                    No search or filters
                  </li>
                </ul>
              </div>
              
              {/* Pro Plan */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-4 text-white">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Crown className="w-4 h-4" />
                  Pro Plan
                </h4>
                <ul className="space-y-1 text-sm">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Unlimited saved messages
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Save from any website
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Organize with folders & tags
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Advanced search & filters
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Date range filtering
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Export capabilities
                  </li>
                </ul>
                <div className="mt-3 pt-3 border-t border-white/20">
                  <p className="text-xs opacity-90">$3/month or $15/year (58% off)</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 flex gap-3">
              <Link
                to="/pricing"
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md font-medium"
              >
                <Crown className="w-4 h-4" />
                {canStartTrial ? 'Or Upgrade to Pro' : 'Upgrade to Pro'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}